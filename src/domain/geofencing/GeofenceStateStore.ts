import { GeofenceTargets } from "./Geofence";
import { InsideRegions, LastNotified } from "./GeofenceEntryPolicy";

// Port : état du geofencing conservé sur l'appareil. Il doit survivre à la
// fermeture de l'appli, car la tâche de fond est lancée sans interface.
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
