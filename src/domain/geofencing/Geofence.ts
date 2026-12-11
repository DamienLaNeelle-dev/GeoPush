import { isWatchable, Reminder } from "@/domain/reminders/Reminder";

export type GeofenceRegion = Readonly<{
  identifier: string;
  latitude: number;
  longitude: number;
  radius: number;
}>;

export type GeofenceTarget = Readonly<{
  reminderId: string;
  placeId: string;
  title: string;
  placeName: string;
  latitude: number;
  longitude: number;
}>;

export type GeofenceTargets = Readonly<Record<string, GeofenceTarget>>;

export type GeofencePlan = Readonly<{
  regions: GeofenceRegion[];
  targets: GeofenceTargets;
}>;

export type GeofenceStatus =
  | "active"
  | "no-reminders"
  | "background-denied"
  | "denied"
  | "notifications-denied";

export const regionIdentifier = (reminderId: string, placeId: string) =>
  `${reminderId}:${placeId}`;

export const reminderIdOfRegion = (regionId: string): string =>
  regionId.split(":")[0];

export const planGeofences = (reminders: readonly Reminder[]): GeofencePlan => {
  const regions: GeofenceRegion[] = [];
  const targets: Record<string, GeofenceTarget> = {};

  for (const reminder of reminders.filter(isWatchable)) {
    for (const place of reminder.places) {
      const identifier = regionIdentifier(reminder.id, place.id);
      regions.push({
        identifier,
        latitude: place.latitude,
        longitude: place.longitude,
        radius: reminder.radius,
      });
      targets[identifier] = {
        reminderId: reminder.id,
        placeId: place.id,
        title: reminder.title,
        placeName: place.name,
        latitude: place.latitude,
        longitude: place.longitude,
      };
    }
  }

  return { regions, targets };
};

export const regionsSignature = (regions: readonly GeofenceRegion[]): string =>
  JSON.stringify(
    [...regions]
      .map(({ identifier, latitude, longitude, radius }) => ({
        identifier,
        latitude,
        longitude,
        radius,
      }))
      .sort((a, b) => a.identifier.localeCompare(b.identifier)),
  );
