import { GeofenceTarget } from "@/domain/geofencing/Geofence";
import { Unsubscribe } from "@/domain/shared/Subscription";

// Notification touchée par l'utilisateur, traduite en termes du domaine.
export type OpenedNotification = Readonly<{
  reminderId: string | null;
  placeId: string | null;
  // La notification demande d'ouvrir la carte du rappel
  opensPlaceMap: boolean;
}>;

export class InvalidNotificationDelayError extends Error {
  constructor() {
    super("Le délai de notification doit être supérieur à zéro.");
    this.name = "InvalidNotificationDelayError";
  }
}

// Port : notifications locales (expo-notifications en production).
export interface NotificationGateway {
  // Notifie immédiatement l'arrivée près d'un commerce.
  notifyNearPlace(target: GeofenceTarget): Promise<void>;
  // Programme une notification de test dans `seconds` secondes.
  scheduleTest(target: GeofenceTarget, seconds: number): Promise<void>;
  cancelAllScheduled(): Promise<void>;

  // Tap qui a lancé l'appli (appli fermée), null s'il n'y en a pas.
  getLastOpened(): Promise<OpenedNotification | null>;
  // Taps reçus appli ouverte ou en arrière-plan (pattern Observer).
  onOpened(listener: (notification: OpenedNotification) => void): Unsubscribe;
  // Oublie le dernier tap, pour ne pas le rejouer au prochain lancement.
  clearLastOpened(): void;
}
