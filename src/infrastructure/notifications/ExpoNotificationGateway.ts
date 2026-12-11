import * as Notifications from "expo-notifications";

import { GeofenceTarget } from "@/domain/geofencing/Geofence";
import {
  NotificationGateway,
  OpenedNotification,
} from "@/domain/notifications/NotificationGateway";
import { Unsubscribe } from "@/domain/shared/Subscription";

import {
  DEFAULT_NOTIFICATION_CHANNEL_ID,
  ensureNotificationPermission,
  REMINDER_CATEGORY_ID,
} from "./notificationChannels";

const PLACE_MAP_URL = "/place-map";

const contentFor = (target: GeofenceTarget) => ({
  title: target.title,
  body: `Vous êtes près de ${target.placeName}.`,
  data: {
    url: PLACE_MAP_URL,
    reminderId: target.reminderId,
    placeId: target.placeId,
    placeName: target.placeName,
    lat: target.latitude,
    lon: target.longitude,
  },
});

// Couche anti-corruption : le contenu d'une notification vient de l'extérieur,
// on n'en garde que des valeurs vérifiées.
const toOpenedNotification = (
  response: Notifications.NotificationResponse | null,
): OpenedNotification | null => {
  // Un tap sur la notification elle-même, pas sur un bouton d'action
  if (response?.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER)
    return null;

  const data = response.notification.request.content.data ?? {};
  return {
    reminderId: typeof data.reminderId === "string" ? data.reminderId : null,
    placeId: typeof data.placeId === "string" ? data.placeId : null,
    opensPlaceMap: data.url === PLACE_MAP_URL,
  };
};

export class ExpoNotificationGateway implements NotificationGateway {
  async notifyNearPlace(target: GeofenceTarget): Promise<void> {
    await ensureNotificationPermission();
    await Notifications.scheduleNotificationAsync({
      // Affiche le bouton « Y aller »
      content: { ...contentFor(target), categoryIdentifier: REMINDER_CATEGORY_ID },
      trigger: null,
    });
  }

  async scheduleTest(target: GeofenceTarget, seconds: number): Promise<void> {
    await ensureNotificationPermission();
    await Notifications.scheduleNotificationAsync({
      content: contentFor(target),
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds,
        channelId: DEFAULT_NOTIFICATION_CHANNEL_ID,
      },
    });
  }

  cancelAllScheduled(): Promise<void> {
    return Notifications.cancelAllScheduledNotificationsAsync();
  }

  async getLastOpened(): Promise<OpenedNotification | null> {
    return toOpenedNotification(
      await Notifications.getLastNotificationResponseAsync(),
    );
  }

  onOpened(listener: (notification: OpenedNotification) => void): Unsubscribe {
    const subscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const opened = toOpenedNotification(response);
        if (opened) listener(opened);
      },
    );
    return () => subscription.remove();
  }

  clearLastOpened(): void {
    Notifications.clearLastNotificationResponse();
  }
}
