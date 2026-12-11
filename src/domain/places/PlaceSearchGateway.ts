import { Coordinates } from "@/domain/shared/Coordinates";

import { CategoryKey } from "./Category";
import { SavedPlace } from "./Place";

// Port : recherche de commerces auprès d'un service externe.
// L'implémentation (OpenStreetMap...) sert de couche anti-corruption :
// elle ne renvoie que des objets du domaine.
export interface PlaceSearchGateway {
  findAround(
    center: Coordinates,
    categories: readonly CategoryKey[],
    radius: number,
  ): Promise<SavedPlace[]>;
}
