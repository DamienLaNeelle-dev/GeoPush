import { GeofenceRegion } from "./Geofence";

// Port : surveillance des zones par le système (expo-location en production).
export interface GeofenceMonitor {
  isRunning(): Promise<boolean>;
  start(regions: readonly GeofenceRegion[]): Promise<void>;
  stop(): Promise<void>;
}
