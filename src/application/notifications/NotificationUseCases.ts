import { GeofenceStateStore } from "@/domain/geofencing/GeofenceStateStore";
import {
  InvalidNotificationDelayError,
  NotificationGateway,
  OpenedNotification,
} from "@/domain/notifications/NotificationGateway";
import { Reminder } from "@/domain/reminders/Reminder";
import { Clock } from "@/domain/shared/Clock";
import { Unsubscribe } from "@/domain/shared/Subscription";

export class NoPlaceToNotifyError extends Error {
  constructor() {
    super("Créez un rappel actif avec au moins un lieu pour tester la notification.");
    this.name = "NoPlaceToNotifyError";
  }
}

// Notification de test sur le premier commerce d'un rappel.
export class ScheduleTestNotification {
  constructor(private readonly notifications: NotificationGateway) {}

  execute(reminder: Reminder, seconds: number): Promise<void> {
    if (!Number.isFinite(seconds) || seconds <= 0) {
      throw new InvalidNotificationDelayError();
    }
    const place = reminder.places[0];
    if (!place) throw new NoPlaceToNotifyError();

    return this.notifications.scheduleTest(
      {
        reminderId: reminder.id,
        placeId: place.id,
        title: reminder.title,
        placeName: place.name,
        latitude: place.latitude,
        longitude: place.longitude,
      },
      seconds,
    );
  }
}

export class CancelScheduledNotifications {
  constructor(private readonly notifications: NotificationGateway) {}

  execute(): Promise<void> {
    return this.notifications.cancelAllScheduled();
  }
}

// Observe les taps sur les notifications (appli fermée puis ouverte).
// Un tap vaut accusé de réception : le rappel ne renotifie pas avant le
// délai anti-doublon.
export class ObserveOpenedNotifications {
  constructor(
    private readonly notifications: NotificationGateway,
    private readonly store: GeofenceStateStore,
    private readonly clock: Clock,
  ) {}

  execute(onOpened: (notification: OpenedNotification) => void): Unsubscribe {
    let active = true;
    const handle = async (notification: OpenedNotification | null) => {
      if (!notification || !active) return;
      await this.acknowledge(notification);
      // Pour ne pas rejouer ce tap au prochain lancement
      this.notifications.clearLastOpened();
      if (active) onOpened(notification);
    };

    void this.notifications.getLastOpened().then(handle);
    const unsubscribe = this.notifications.onOpened((n) => void handle(n));

    return () => {
      active = false;
      unsubscribe();
    };
  }

  private async acknowledge({ reminderId }: OpenedNotification): Promise<void> {
    if (!reminderId) return;
    const lastNotified = await this.store.getLastNotified();
    await this.store.saveLastNotified({
      ...lastNotified,
      [reminderId]: this.clock.now(),
    });
  }
}
