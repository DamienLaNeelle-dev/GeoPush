// Stratégies de recherche (pattern Strategy) : chaque fournisseur gratuit
// (sans clé) sait interroger un service OpenStreetMap et traduire sa réponse
// en commerces du domaine (couche anti-corruption).
import { CategoryKey } from "@/domain/places/Category";
import { SavedPlace } from "@/domain/places/Place";
import { Coordinates } from "@/domain/shared/Coordinates";

import { categoryOfTags, OSM_TAGS, unnamed } from "./osmCategories";

export interface PlaceProvider {
  readonly name: string;
  search(
    center: Coordinates,
    categories: readonly CategoryKey[],
    radius: number,
    signal: AbortSignal,
  ): Promise<SavedPlace[]>;
}

// Les serveurs publics demandent d'identifier l'application.
const APP_HEADERS = {
  "User-Agent": "GeoPush/1.0 (projet etudiant, rappels geolocalises)",
  Referer: "https://geopush.app",
};

const hostOf = (url: string) => url.replace(/^https?:\/\//, "").split("/")[0];

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new Error("annulé"));
    });
  });

const httpError = async (response: Response) => {
  const body = (await response.text())
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
  return new Error(`HTTP ${response.status}${body ? ` - ${body}` : ""}`);
};

// --- Overpass ---------------------------------------------------------------

interface OverpassElement {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

export const buildOverpassQuery = (
  { latitude, longitude }: Coordinates,
  categories: readonly CategoryKey[],
  radius: number,
): string => {
  const parts = categories
    .map((key) => {
      const { tag, value } = OSM_TAGS[key];
      return `nwr["${tag}"="${value}"](around:${radius},${latitude},${longitude});`;
    })
    .join("");
  return `[out:json][timeout:15];(${parts});out center tags;`;
};

export const parseOverpass = (elements: OverpassElement[]): SavedPlace[] => {
  const places: SavedPlace[] = [];
  for (const el of elements) {
    const latitude = el.lat ?? el.center?.lat;
    const longitude = el.lon ?? el.center?.lon;
    const tags = el.tags ?? {};
    const category = categoryOfTags(tags);
    if (latitude === undefined || longitude === undefined || !category) continue;

    places.push({
      id: `${el.type}/${el.id}`,
      name: tags.name ?? tags.brand ?? unnamed(category),
      category,
      latitude,
      longitude,
    });
  }
  return places;
};

export class OverpassProvider implements PlaceProvider {
  readonly name: string;

  constructor(private readonly url: string) {
    this.name = hostOf(url);
  }

  async search(
    center: Coordinates,
    categories: readonly CategoryKey[],
    radius: number,
    signal: AbortSignal,
  ): Promise<SavedPlace[]> {
    const query = buildOverpassQuery(center, categories, radius);
    const response = await fetch(this.url, {
      method: "POST",
      headers: {
        ...APP_HEADERS,
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: `data=${encodeURIComponent(query)}`,
      signal,
    });
    if (!response.ok) throw await httpError(response);

    const data = await response.json();
    return parseOverpass(data.elements ?? []);
  }
}

// --- Nominatim --------------------------------------------------------------

interface NominatimResult {
  type: string;
  osm_type: string;
  osm_id: number;
  name?: string;
  lat: string;
  lon: string;
}

const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";

export class NominatimProvider implements PlaceProvider {
  readonly name = hostOf(NOMINATIM_URL);

  async search(
    { latitude, longitude }: Coordinates,
    categories: readonly CategoryKey[],
    radius: number,
    signal: AbortSignal,
  ): Promise<SavedPlace[]> {
    // Boîte englobant le cercle de recherche (x = longitude, y = latitude).
    const dLat = radius / 111320;
    const dLon = radius / (111320 * Math.cos((latitude * Math.PI) / 180));
    const viewbox = `${longitude - dLon},${latitude + dLat},${longitude + dLon},${latitude - dLat}`;

    const places: SavedPlace[] = [];
    for (let i = 0; i < categories.length; i++) {
      // Nominatim impose au maximum 1 requête par seconde.
      if (i > 0) await sleep(1100, signal);

      const category = categories[i];
      const { value } = OSM_TAGS[category];
      const url =
        `${NOMINATIM_URL}?q=${encodeURIComponent(`[${value}]`)}` +
        `&viewbox=${viewbox}&bounded=1&limit=40&format=jsonv2`;

      const response = await fetch(url, {
        headers: { ...APP_HEADERS, Accept: "application/json" },
        signal,
      });
      if (!response.ok) throw await httpError(response);

      const results: NominatimResult[] = await response.json();
      for (const r of results) {
        if (r.type !== value) continue;
        places.push({
          id: `${r.osm_type}/${r.osm_id}`,
          name: r.name || unnamed(category),
          category,
          latitude: parseFloat(r.lat),
          longitude: parseFloat(r.lon),
        });
      }
    }
    return places;
  }
}
