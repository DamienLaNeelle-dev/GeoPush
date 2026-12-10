import { reminderIdOfRegion } from "@/domain/geofencing/Geofence";
import {
  evaluateGeofenceEvent,
  GeofenceAction,
  GeofenceEvent,
} from "@/domain/geofencing/GeofenceEntryPolicy";
import { GeofenceStateStore } from "@/domain/geofencing/GeofenceStateStore";
import { NotificationGateway } from "@/domain/notifications/NotificationGateway";
import { Clock } from "@/domain/shared/Clock";

export type GeofenceEventOutcome = GeofenceAction | "unknown-region";

// Appelé par la tâche de fond quand l'OS signale une entrée / sortie de zone.
export class HandleGeofenceEvent {
  constructor(
    private readonly store: GeofenceStateStore,
    private readonly notifications: NotificationGateway,
    private readonly clock: Clock,
  ) {}

  async execute(
    event: GeofenceEvent,
    regionId: string,
  ): Promise<GeofenceEventOutcome> {
    const [inside, lastNotified, targets] = await Promise.all([
      this.store.getInsideRegions(),
      this.store.getLastNotified(),
      this.store.getTargets(),
    ]);
    const target = targets[regionId];

    const decision = evaluateGeofenceEvent({
      event,
      regionId,
      cooldownKey: target?.reminderId ?? reminderIdOfRegion(regionId),
      inside,
      lastNotified,
      now: this.clock.now(),
    });

    if (decision.action === "ignored-already-inside") return decision.action;

    await this.store.saveInsideRegions(decision.inside);
    if (decision.action !== "notify") return decision.action;

    // Zone inconnue (rappel supprimé entre-temps) : rien à notifier
    if (!target) return "unknown-region";

    await this.store.saveLastNotified(decision.lastNotified);
    await this.notifications.notifyNearPlace(target);
    return "notify";
  }
}
