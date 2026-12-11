import { GeofenceRegion } from "./Geofence";

export interface GeofenceMonitor {
  isRunning(): Promise<boolean>;
  start(regions: readonly GeofenceRegion[]): Promise<void>;
  stop(): Promise<void>;
}
