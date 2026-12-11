import { Coordinates, distanceInMeters } from "@/domain/shared/Coordinates";

import { CategoryKey } from "./Category";

// Rayon de recherche par défaut autour de l'utilisateur (mètres)
// et nombre maximum de commerces retenus.
export const SEARCH_RADIUS = 3000;
export const MAX_PLACES = 20;

// Un commerce (identifiant OpenStreetMap, ex. "node/123456").
export type SavedPlace = Readonly<{
  id: string;
  name: string;
  category: CategoryKey;
  latitude: number;
  longitude: number;
}>;

// Un commerce trouvé lors d'une recherche, avec sa distance au point de recherche.
export type Place = SavedPlace & Readonly<{ distance: number }>;

// Règle métier : garde les commerces des catégories demandées dans le rayon,
// du plus proche au plus lointain, limités à `limit`.
export const rankPlacesAround = (
  candidates: readonly SavedPlace[],
  center: Coordinates,
  categories: readonly CategoryKey[],
  radius: number,
  limit: number = MAX_PLACES,
): Place[] =>
  candidates
    .filter((place) => categories.includes(place.category))
    .map((place) => ({ ...place, distance: distanceInMeters(center, place) }))
    .filter((place) => place.distance <= radius)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit);
