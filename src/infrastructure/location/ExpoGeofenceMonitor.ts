import * as Location from "expo-location";

import { GeofenceRegion } from "@/domain/geofencing/Geofence";
import { GeofenceMonitor } from "@/domain/geofencing/GeofenceMonitor";

import { GEOFENCING_TASK_NAME } from "./geofencingTaskName";

export class ExpoGeofenceMonitor implements GeofenceMonitor {
  isRunning(): Promise<boolean> {
    return Location.hasStartedGeofencingAsync(GEOFENCING_TASK_NAME);
  }

  start(regions: readonly GeofenceRegion[]): Promise<void> {
    return Location.startGeofencingAsync(
      GEOFENCING_TASK_NAME,
      regions.map((region) => ({
        ...region,
        notifyOnEnter: true,
        // Les sorties sont aussi suivies : sans elles l'OS ne sait pas toujours
        // que l'on est sorti, et ne renvoie pas d'« Enter » au retour.
        notifyOnExit: true,
      })),
    );
  }

  stop(): Promise<void> {
    return Location.stopGeofencingAsync(GEOFENCING_TASK_NAME);
  }
}
