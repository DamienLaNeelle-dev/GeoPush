import {
  GeofenceStatus,
  planGeofences,
  regionsSignature,
} from "@/domain/geofencing/Geofence";
import { GeofenceMonitor } from "@/domain/geofencing/GeofenceMonitor";
import { GeofenceStateStore } from "@/domain/geofencing/GeofenceStateStore";
import { PermissionKey } from "@/domain/permissions/Permission";
import { PermissionGateway } from "@/domain/permissions/PermissionGateway";
import { Reminder } from "@/domain/reminders/Reminder";

// Statut renvoyé quand une permission manque (mode dégradé).
const REQUIRED_PERMISSIONS: readonly [PermissionKey, GeofenceStatus][] = [
  ["location", "denied"],
  ["background", "background-denied"],
  ["notifications", "notifications-denied"],
];

// Met les zones surveillées par l'OS en accord avec les rappels actifs.
export class SyncGeofences {
  // Les synchronisations s'exécutent l'une après l'autre : la dernière
  // demandée l'emporte toujours, sans courses entre elles.
  private queue: Promise<unknown> = Promise.resolve();

  constructor(
    private readonly monitor: GeofenceMonitor,
    private readonly store: GeofenceStateStore,
    private readonly permissions: PermissionGateway,
  ) {}

  execute(reminders: readonly Reminder[]): Promise<GeofenceStatus> {
    const run = this.queue
      .catch(() => undefined)
      .then(() => this.synchronize(reminders));
    this.queue = run;
    return run;
  }

  private async synchronize(
    reminders: readonly Reminder[],
  ): Promise<GeofenceStatus> {
    const { regions, targets } = planGeofences(reminders);

    if (regions.length === 0) {
      await this.stop();
      await this.store.clearTargets();
      return "no-reminders";
    }

    // Mode dégradé : on arrête les zones au lieu de lancer une erreur
    const missing = await this.missingPermission();
    if (missing) {
      await this.stop();
      return missing;
    }

    await this.store.saveTargets(targets);

    const signature = regionsSignature(regions);
    const [currentSignature, running] = await Promise.all([
      this.store.getRegionsSignature(),
      this.monitor.isRunning(),
    ]);
    if (running && currentSignature === signature) return "active";

    if (running) await this.monitor.stop();
    await this.monitor.start(regions);
    await this.store.saveRegionsSignature(signature);
    return "active";
  }

  // Demande chaque permission manquante ; renvoie le statut de la première refusée.
  private async missingPermission(): Promise<GeofenceStatus | null> {
    for (const [key, status] of REQUIRED_PERMISSIONS) {
      const current = await this.permissions.get(key);
      const permission = current.granted
        ? current
        : await this.permissions.request(key);
      if (!permission.granted) return status;
    }
    return null;
  }

  private async stop(): Promise<void> {
    if (await this.monitor.isRunning()) await this.monitor.stop();
    await this.store.clearRegionsSignature();
  }
}
