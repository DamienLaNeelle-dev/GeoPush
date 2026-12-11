import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

export const DEFAULT_NOTIFICATION_CHANNEL_ID = "default";
export const GEOFENCE_NOTIFICATION_CHANNEL_ID = "geopush-reminders";
export const REMINDER_CATEGORY_ID = "reminder";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function ensureNotificationChannels(): Promise<void> {
  await Notifications.setNotificationCategoryAsync(REMINDER_CATEGORY_ID, [
    {
      identifier: "go",
      buttonTitle: "Y aller",
      options: { opensAppToForeground: true },
    },
  ]);

  if (Platform.OS !== "android") return;

  await Notifications.setNotificationChannelAsync(
    DEFAULT_NOTIFICATION_CHANNEL_ID,
    {
      name: "Général",
      description: "Notifications générales",
      importance: Notifications.AndroidImportance.MAX,
    },
  );
  await Notifications.setNotificationChannelAsync(
    GEOFENCE_NOTIFICATION_CHANNEL_ID,
    {
      name: "Rappels GeoPush",
      description: "Notifications déclenchées près des lieux enregistrés.",
      importance: Notifications.AndroidImportance.DEFAULT,
    },
  );
}

export async function ensureNotificationPermission(): Promise<void> {
  const current = await Notifications.getPermissionsAsync();
  const permission =
    current.status === "granted"
      ? current
      : await Notifications.requestPermissionsAsync();

  if (permission.status !== "granted") {
    throw new Error("La permission d'envoyer des notifications est requise.");
  }
  await ensureNotificationChannels();
}
