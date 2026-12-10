import * as Location from "expo-location";
import * as Notifications from "expo-notifications";

import {
  PermissionKey,
  PermissionState,
} from "@/domain/permissions/Permission";
import { PermissionGateway } from "@/domain/permissions/PermissionGateway";
import { ensureNotificationChannels } from "@/infrastructure/notifications/notificationChannels";

const toState = (p: {
  granted: boolean;
  canAskAgain: boolean;
}): PermissionState => ({ granted: p.granted, canAskAgain: p.canAskAgain });

// Les canaux sont nécessaires dès que les notifications sont accordées.
const withChannels = async (state: PermissionState) => {
  if (state.granted) await ensureNotificationChannels();
  return state;
};

const readers: Record<PermissionKey, () => Promise<PermissionState>> = {
  location: async () => toState(await Location.getForegroundPermissionsAsync()),
  background: async () => toState(await Location.getBackgroundPermissionsAsync()),
  notifications: async () =>
    withChannels(toState(await Notifications.getPermissionsAsync())),
};

const requesters: Record<PermissionKey, () => Promise<PermissionState>> = {
  location: async () =>
    toState(await Location.requestForegroundPermissionsAsync()),
  // Ne peut être demandée qu'une fois la position « pendant l'utilisation » accordée
  background: async () =>
    toState(await Location.requestBackgroundPermissionsAsync()),
  notifications: async () => {
    // Android 13+ : la demande ne s'affiche que si un canal existe déjà
    await ensureNotificationChannels();
    return withChannels(toState(await Notifications.requestPermissionsAsync()));
  },
};

export class ExpoPermissionGateway implements PermissionGateway {
  get(key: PermissionKey): Promise<PermissionState> {
    return readers[key]();
  }

  request(key: PermissionKey): Promise<PermissionState> {
    return requesters[key]();
  }
}
