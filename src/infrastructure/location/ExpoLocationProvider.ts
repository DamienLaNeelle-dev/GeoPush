import * as Location from "expo-location";

import {
  LocationPermissionDeniedError,
  LocationProvider,
} from "@/domain/location/LocationProvider";
import { Coordinates, createCoordinates } from "@/domain/shared/Coordinates";

export class ExpoLocationProvider implements LocationProvider {
  // Demande l'autorisation (si besoin) puis renvoie la position GPS actuelle.
  async getCurrentPosition(): Promise<Coordinates> {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") throw new LocationPermissionDeniedError();

    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return createCoordinates(
      position.coords.latitude,
      position.coords.longitude,
    );
  }
}
