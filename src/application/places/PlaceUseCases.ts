import { LocationProvider } from "@/domain/location/LocationProvider";
import { CategoryKey } from "@/domain/places/Category";
import { Place, rankPlacesAround, SEARCH_RADIUS } from "@/domain/places/Place";
import { PlaceSearchGateway } from "@/domain/places/PlaceSearchGateway";
import { Coordinates } from "@/domain/shared/Coordinates";

export class GetCurrentPosition {
  constructor(private readonly location: LocationProvider) {}

  execute(): Promise<Coordinates> {
    return this.location.getCurrentPosition();
  }
}

// Commerces des catégories demandées autour d'un point (sinon de la position
// GPS), triés du plus proche au plus lointain.
export class SearchNearbyPlaces {
  constructor(
    private readonly places: PlaceSearchGateway,
    private readonly location: LocationProvider,
  ) {}

  async execute(
    categories: readonly CategoryKey[],
    center?: Coordinates,
    radius: number = SEARCH_RADIUS,
  ): Promise<Place[]> {
    if (categories.length === 0) return [];

    const origin = center ?? (await this.location.getCurrentPosition());
    const candidates = await this.places.findAround(origin, categories, radius);
    return rankPlacesAround(candidates, origin, categories, radius);
  }
}
