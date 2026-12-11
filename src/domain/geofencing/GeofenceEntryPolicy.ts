// Politique « entrée de zone » : logique pure, sans expo ni stockage,
// pour pouvoir être testée facilement.

// Délai minimum entre deux notifications pour un même rappel : 15 minutes
export const GEOFENCE_NOTIFICATION_COOLDOWN_MS = 15 * 60 * 1000;

// Zones dans lesquelles l'utilisateur se trouve déjà (déjà notifié)
export type InsideRegions = Readonly<Record<string, true>>;
// Clé anti-doublon (identifiant de rappel) -> date de la dernière notification
export type LastNotified = Readonly<Record<string, number>>;

export type GeofenceEvent = "enter" | "exit";

export type GeofenceAction =
  | "notify" // il faut envoyer la notification
  | "exited" // sortie de zone enregistrée, rien à notifier
  | "ignored-already-inside" // « Enter » en double : on est déjà dans la zone
  | "ignored-cooldown"; // une notification a déjà été envoyée il y a moins de 15 min

export type GeofenceDecision = Readonly<{
  action: GeofenceAction;
  // Nouvel état à sauvegarder (les objets reçus ne sont jamais modifiés)
  inside: InsideRegions;
  lastNotified: LastNotified;
}>;

type EvaluateParams = {
  event: GeofenceEvent;
  regionId: string;
  // L'anti-doublon est compté par rappel (et non par lieu) : un rappel avec
  // plusieurs commerces ne notifie qu'une fois par délai.
  cooldownKey: string;
  inside: InsideRegions;
  lastNotified: LastNotified;
  now: number;
  cooldownMs?: number;
};

export const evaluateGeofenceEvent = ({
  event,
  regionId,
  cooldownKey,
  inside,
  lastNotified,
  now,
  cooldownMs = GEOFENCE_NOTIFICATION_COOLDOWN_MS,
}: EvaluateParams): GeofenceDecision => {
  if (event === "exit") {
    // Sortie de zone : la prochaine entrée pourra de nouveau notifier
    const { [regionId]: _removed, ...insideAfterExit } = inside;
    return { action: "exited", inside: insideAfterExit, lastNotified };
  }

  // L'OS renvoie un « Enter » à chaque (ré)enregistrement des zones, donc
  // à chaque ouverture de l'appli si on est déjà dedans : on l'ignore.
  if (inside[regionId]) {
    return { action: "ignored-already-inside", inside, lastNotified };
  }

  const insideAfterEnter: InsideRegions = { ...inside, [regionId]: true };

  // Anti-doublon : pas de nouvelle alerte avant la fin du délai
  if (now - (lastNotified[cooldownKey] ?? 0) < cooldownMs) {
    return {
      action: "ignored-cooldown",
      inside: insideAfterEnter,
      lastNotified,
    };
  }

  return {
    action: "notify",
    inside: insideAfterEnter,
    lastNotified: { ...lastNotified, [cooldownKey]: now },
  };
};
