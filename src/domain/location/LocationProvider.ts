import { Coordinates } from "@/domain/shared/Coordinates";

export class LocationPermissionDeniedError extends Error {
  constructor() {
    super("LOCATION_PERMISSION_DENIED");
    this.name = "LocationPermissionDeniedError";
  }
}

// Port : position GPS actuelle de l'appareil.
// Lève LocationPermissionDeniedError si l'utilisateur refuse.
export interface LocationProvider {
  getCurrentPosition(): Promise<Coordinates>;
}
