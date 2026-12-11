// Racine de composition : le SEUL endroit qui connaît à la fois les cas
// d'utilisation et les implémentations concrètes (Firebase, Expo, OSM).
// Les dépendances sont injectées par constructeur (Dependency Injection) et
// le conteneur est un Singleton : une seule instance par processus JS.
import {
  ObserveAuthState,
  SignIn,
  SignOut,
  SignUp,
} from "@/application/auth/AuthUseCases";
import { HandleGeofenceEvent } from "@/application/geofencing/HandleGeofenceEvent";
import { SyncGeofences } from "@/application/geofencing/SyncGeofences";
import {
  CancelScheduledNotifications,
  ObserveOpenedNotifications,
  ScheduleTestNotification,
} from "@/application/notifications/NotificationUseCases";
import {
  GetPermission,
  GetPermissions,
  RequestMissingPermissions,
  RequestPermission,
} from "@/application/permissions/PermissionUseCases";
import {
  GetCurrentPosition,
  SearchNearbyPlaces,
} from "@/application/places/PlaceUseCases";
import {
  CreateReminder,
  DeleteReminder,
  ObserveReminders,
  SetReminderDone,
  UpdateReminder,
} from "@/application/reminders/ReminderUseCases";
import { Clock } from "@/domain/shared/Clock";
import { auth, db } from "@/infrastructure/firebase/firebaseApp";
import { FirebaseAuthGateway } from "@/infrastructure/firebase/FirebaseAuthGateway";
import { FirestoreReminderRepository } from "@/infrastructure/firebase/FirestoreReminderRepository";
import { ExpoGeofenceMonitor } from "@/infrastructure/location/ExpoGeofenceMonitor";
import { ExpoLocationProvider } from "@/infrastructure/location/ExpoLocationProvider";
import { ExpoNotificationGateway } from "@/infrastructure/notifications/ExpoNotificationGateway";
import { ExpoPermissionGateway } from "@/infrastructure/permissions/ExpoPermissionGateway";
import { CachedPlaceSearchGateway } from "@/infrastructure/places/CachedPlaceSearchGateway";
import {
  NominatimProvider,
  OverpassProvider,
} from "@/infrastructure/places/PlaceProviders";
import { RacingPlaceSearchGateway } from "@/infrastructure/places/RacingPlaceSearchGateway";
import { AsyncStorageGeofenceStateStore } from "@/infrastructure/storage/AsyncStorageGeofenceStateStore";

const createContainer = () => {
  // --- Adaptateurs (Frameworks & Drivers) ---
  const clock: Clock = { now: () => Date.now() };
  const authGateway = new FirebaseAuthGateway(auth);
  const reminderRepository = new FirestoreReminderRepository(db);
  const locationProvider = new ExpoLocationProvider();
  const permissionGateway = new ExpoPermissionGateway();
  const notificationGateway = new ExpoNotificationGateway();
  const geofenceMonitor = new ExpoGeofenceMonitor();
  const geofenceStore = new AsyncStorageGeofenceStateStore();
  // Ordre des fournisseurs : 2 serveurs Overpass, Nominatim, puis les autres.
  const placeSearch = new CachedPlaceSearchGateway(
    new RacingPlaceSearchGateway([
      new OverpassProvider("https://overpass-api.de/api/interpreter"),
      new OverpassProvider("https://ovp.dresel.systems/api/interpreter"),
      new NominatimProvider(),
      new OverpassProvider("https://overpass.private.coffee/api/interpreter"),
      new OverpassProvider(
        "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
      ),
    ]),
  );

  const getPermissions = new GetPermissions(permissionGateway);

  // --- Cas d'utilisation ---
  return {
    signIn: new SignIn(authGateway),
    signUp: new SignUp(authGateway),
    signOut: new SignOut(authGateway),
    observeAuthState: new ObserveAuthState(authGateway),

    observeReminders: new ObserveReminders(reminderRepository),
    createReminder: new CreateReminder(reminderRepository, clock),
    updateReminder: new UpdateReminder(reminderRepository),
    setReminderDone: new SetReminderDone(reminderRepository, clock),
    deleteReminder: new DeleteReminder(reminderRepository),

    getCurrentPosition: new GetCurrentPosition(locationProvider),
    searchNearbyPlaces: new SearchNearbyPlaces(placeSearch, locationProvider),

    getPermissions,
    requestMissingPermissions: new RequestMissingPermissions(
      permissionGateway,
      getPermissions,
    ),
    getPermission: new GetPermission(permissionGateway),
    requestPermission: new RequestPermission(permissionGateway),

    syncGeofences: new SyncGeofences(
      geofenceMonitor,
      geofenceStore,
      permissionGateway,
    ),
    handleGeofenceEvent: new HandleGeofenceEvent(
      geofenceStore,
      notificationGateway,
      clock,
    ),

    scheduleTestNotification: new ScheduleTestNotification(notificationGateway),
    cancelScheduledNotifications: new CancelScheduledNotifications(
      notificationGateway,
    ),
    observeOpenedNotifications: new ObserveOpenedNotifications(
      notificationGateway,
      geofenceStore,
      clock,
    ),
  };
};

export type Container = ReturnType<typeof createContainer>;

// Singleton : instancié une seule fois, au premier import.
export const container: Container = createContainer();
