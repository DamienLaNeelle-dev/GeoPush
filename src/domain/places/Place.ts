import { Coordinates, distanceInMeters } from "@/domain/shared/Coordinates";

import { CategoryKey } from "./Category";

export const SEARCH_RADIUS = 3000;
export const MAX_PLACES = 20;

export type SavedPlace = Readonly<{
  id: string;
  name: string;
  category: CategoryKey;
  latitude: number;
  longitude: number;
}>;

export type Place = SavedPlace & Readonly<{ distance: number }>;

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
