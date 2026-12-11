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
        notifyOnExit: true,
      })),
    );
  }

  stop(): Promise<void> {
    return Location.stopGeofencingAsync(GEOFENCING_TASK_NAME);
  }
}
