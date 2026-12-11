import { Coordinates } from "@/domain/shared/Coordinates";

import { CategoryKey } from "./Category";
import { SavedPlace } from "./Place";

export interface PlaceSearchGateway {
  findAround(
    center: Coordinates,
    categories: readonly CategoryKey[],
    radius: number,
  ): Promise<SavedPlace[]>;
}
