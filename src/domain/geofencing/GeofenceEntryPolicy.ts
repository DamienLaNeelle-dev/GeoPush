export const GEOFENCE_NOTIFICATION_COOLDOWN_MS = 15 * 60 * 1000;

export type InsideRegions = Readonly<Record<string, true>>;
export type LastNotified = Readonly<Record<string, number>>;

export type GeofenceEvent = "enter" | "exit";

export type GeofenceAction =
  | "notify"
  | "exited"
  | "ignored-already-inside"
  | "ignored-cooldown";

export type GeofenceDecision = Readonly<{
  action: GeofenceAction;
  inside: InsideRegions;
  lastNotified: LastNotified;
}>;

type EvaluateParams = {
  event: GeofenceEvent;
  regionId: string;
  cooldownKey: string;
  inside: InsideRegions;
  lastNotified: LastNotified;
  now: number;
  cooldownMs?: number;
};

export const evaluateGeofenceEvent = ({
  event,
  regionId,
  cooldownKey,
  inside,
  lastNotified,
  now,
  cooldownMs = GEOFENCE_NOTIFICATION_COOLDOWN_MS,
}: EvaluateParams): GeofenceDecision => {
  if (event === "exit") {
    const { [regionId]: _removed, ...insideAfterExit } = inside;
    return { action: "exited", inside: insideAfterExit, lastNotified };
  }

  if (inside[regionId]) {
    return { action: "ignored-already-inside", inside, lastNotified };
  }

  const insideAfterEnter: InsideRegions = { ...inside, [regionId]: true };

  if (now - (lastNotified[cooldownKey] ?? 0) < cooldownMs) {
    return {
      action: "ignored-cooldown",
      inside: insideAfterEnter,
      lastNotified,
    };
  }

  return {
    action: "notify",
    inside: insideAfterEnter,
    lastNotified: { ...lastNotified, [cooldownKey]: now },
  };
};
