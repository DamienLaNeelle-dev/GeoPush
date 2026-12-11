import { GeofenceTargets } from "./Geofence";
import { InsideRegions, LastNotified } from "./GeofenceEntryPolicy";

export interface GeofenceStateStore {
  getTargets(): Promise<GeofenceTargets>;
  saveTargets(targets: GeofenceTargets): Promise<void>;
  clearTargets(): Promise<void>;

  getRegionsSignature(): Promise<string | null>;
  saveRegionsSignature(signature: string): Promise<void>;
  clearRegionsSignature(): Promise<void>;

  getInsideRegions(): Promise<InsideRegions>;
  saveInsideRegions(inside: InsideRegions): Promise<void>;

  getLastNotified(): Promise<LastNotified>;
  saveLastNotified(lastNotified: LastNotified): Promise<void>;
}
