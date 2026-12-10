// Tâche de fond (Frameworks & Drivers) : reçoit les événements de l'OS,
// les traduit et délègue toute la décision au cas d'utilisation.
// Doit être importée au démarrage de l'appli (cf. src/app/_layout.tsx).
import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";

import { container } from "@/di/container";
import { GeofenceEvent } from "@/domain/geofencing/GeofenceEntryPolicy";

import { GEOFENCING_TASK_NAME } from "./geofencingTaskName";

type GeofencingTaskData = {
  eventType: Location.GeofencingEventType;
  region: Location.LocationRegion;
};

// Traduit l'événement expo en événement du domaine (null = ignoré)
const toGeofenceEvent = (
  eventType: Location.GeofencingEventType,
): GeofenceEvent | null => {
  if (eventType === Location.GeofencingEventType.Enter) return "enter";
  if (eventType === Location.GeofencingEventType.Exit) return "exit";
  return null;
};

TaskManager.defineTask<GeofencingTaskData>(
  GEOFENCING_TASK_NAME,
  async ({ data, error }) => {
    if (error) {
      console.error("Erreur du geofencing GeoPush", error);
      return;
    }
    if (!data) return;

    const regionId = data.region.identifier;
    if (!regionId) {
      console.error("La région de geofencing reçue n'a pas d'identifiant.");
      return;
    }

    const event = toGeofenceEvent(data.eventType);
    if (!event) return;

    const outcome = await container.handleGeofenceEvent.execute(event, regionId);
    if (outcome === "ignored-already-inside") {
      console.log(`Notification ignorée pour ${regionId} : déjà dans la zone.`);
    } else if (outcome === "ignored-cooldown") {
      console.log(`Notification ignorée pour ${regionId} : délai anti-doublon actif.`);
    } else if (outcome === "unknown-region") {
      console.error(`Aucun rappel trouvé pour la région ${regionId}`);
    }
  },
);
