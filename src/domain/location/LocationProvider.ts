import { Coordinates } from "@/domain/shared/Coordinates";

export class LocationPermissionDeniedError extends Error {
  constructor() {
    super("LOCATION_PERMISSION_DENIED");
    this.name = "LocationPermissionDeniedError";
  }
}

export interface LocationProvider {
  getCurrentPosition(): Promise<Coordinates>;
}
