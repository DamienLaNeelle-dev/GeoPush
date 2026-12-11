import { GeofenceTarget } from "@/domain/geofencing/Geofence";
import { Unsubscribe } from "@/domain/shared/Subscription";

export type OpenedNotification = Readonly<{
  reminderId: string | null;
  placeId: string | null;
  opensPlaceMap: boolean;
}>;

export class InvalidNotificationDelayError extends Error {
  constructor() {
    super("Le délai de notification doit être supérieur à zéro.");
    this.name = "InvalidNotificationDelayError";
  }
}

export interface NotificationGateway {
  notifyNearPlace(target: GeofenceTarget): Promise<void>;
  scheduleTest(target: GeofenceTarget, seconds: number): Promise<void>;
  cancelAllScheduled(): Promise<void>;

  getLastOpened(): Promise<OpenedNotification | null>;
  onOpened(listener: (notification: OpenedNotification) => void): Unsubscribe;
  clearLastOpened(): void;
}
