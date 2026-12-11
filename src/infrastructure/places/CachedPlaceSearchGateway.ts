import AsyncStorage from "@react-native-async-storage/async-storage";

import { CategoryKey } from "@/domain/places/Category";
import { SavedPlace } from "@/domain/places/Place";
import { PlaceSearchGateway } from "@/domain/places/PlaceSearchGateway";
import { Coordinates } from "@/domain/shared/Coordinates";

const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 h

// Clé arrondie à ~100 m : assez fine pour que chaque déplacement de carte
// donne des résultats frais, assez large pour éviter de rappeler les serveurs pour rien.
const cacheKey = (
  { latitude, longitude }: Coordinates,
  categories: readonly CategoryKey[],
  radius: number,
) =>
  `places:v3:${latitude.toFixed(3)}:${longitude.toFixed(3)}:${[...categories].sort().join(",")}:${radius}`;

// Pattern Decorator : ajoute un cache local à n'importe quel PlaceSearchGateway,
// sans le modifier (principe ouvert/fermé).
export class CachedPlaceSearchGateway implements PlaceSearchGateway {
  constructor(private readonly inner: PlaceSearchGateway) {}

  async findAround(
    center: Coordinates,
    categories: readonly CategoryKey[],
    radius: number,
  ): Promise<SavedPlace[]> {
    const key = cacheKey(center, categories, radius);
    const cached = await this.read(key);
    if (cached) return cached;

    const places = await this.inner.findAround(center, categories, radius);
    if (places.length > 0) await this.write(key, places); // on ne garde pas un résultat vide
    return places;
  }

  private async read(key: string): Promise<SavedPlace[] | null> {
    try {
      const raw = await AsyncStorage.getItem(key);
      if (!raw) return null;
      const { savedAt, places } = JSON.parse(raw);
      if (Date.now() - savedAt > CACHE_TTL) return null;
      return places as SavedPlace[];
    } catch {
      return null;
    }
  }

  private async write(key: string, places: SavedPlace[]): Promise<void> {
    try {
      await AsyncStorage.setItem(
        key,
        JSON.stringify({ savedAt: Date.now(), places }),
      );
    } catch {
      // Le cache est facultatif : on ignore les erreurs.
    }
  }
}
