import AsyncStorage from "@react-native-async-storage/async-storage";

import { GeofenceTargets } from "@/domain/geofencing/Geofence";
import {
  InsideRegions,
  LastNotified,
} from "@/domain/geofencing/GeofenceEntryPolicy";
import { GeofenceStateStore } from "@/domain/geofencing/GeofenceStateStore";

// Clés inchangées par rapport à l'ancienne version : l'état déjà stocké reste valable.
const KEYS = {
  targets: "@geopush/geofence-targets",
  signature: "@geopush/geofence-regions",
  inside: "@geopush/geofence-inside",
  lastNotified: "@geopush/geofence-last-notified",
} as const;

const readJson = async <T extends object>(key: string): Promise<T> => {
  const json = await AsyncStorage.getItem(key);
  return json ? (JSON.parse(json) as T) : ({} as T);
};

const writeJson = (key: string, value: object) =>
  AsyncStorage.setItem(key, JSON.stringify(value));

export class AsyncStorageGeofenceStateStore implements GeofenceStateStore {
  getTargets = () => readJson<GeofenceTargets>(KEYS.targets);
  saveTargets = (targets: GeofenceTargets) => writeJson(KEYS.targets, targets);
  clearTargets = () => AsyncStorage.removeItem(KEYS.targets);

  getRegionsSignature = () => AsyncStorage.getItem(KEYS.signature);
  saveRegionsSignature = (signature: string) =>
    AsyncStorage.setItem(KEYS.signature, signature);
  clearRegionsSignature = () => AsyncStorage.removeItem(KEYS.signature);

  getInsideRegions = () => readJson<InsideRegions>(KEYS.inside);
  saveInsideRegions = (inside: InsideRegions) => writeJson(KEYS.inside, inside);

  getLastNotified = () => readJson<LastNotified>(KEYS.lastNotified);
  saveLastNotified = (lastNotified: LastNotified) =>
    writeJson(KEYS.lastNotified, lastNotified);
}
