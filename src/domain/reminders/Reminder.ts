import { CategoryKey } from "@/domain/places/Category";
import { MAX_PLACES, SavedPlace } from "@/domain/places/Place";

// Rayons de déclenchement proposés (en mètres).
export const RADIUS_OPTIONS = [100, 250, 500, 1000, 2000] as const;
export const DEFAULT_RADIUS = 500;

export type ReminderStatus = "active" | "done";

// Agrégat « Rappel » : sa racine est l'entité Reminder (identifiée par `id`).
// Les commerces (SavedPlace) n'existent qu'à travers elle.
export type Reminder = Readonly<{
  id: string;
  title: string;
  // Catégories de commerces visées (ex. boulangerie, supermarché).
  categories: readonly CategoryKey[];
  // Commerces précis choisis (MAX_PLACES au maximum).
  places: readonly SavedPlace[];
  radius: number; // rayon de déclenchement, en mètres
  status: ReminderStatus;
  createdAt: number;
  completedAt: number | null;
}>;

// Ce que l'utilisateur saisit (le reste est géré par le domaine).
export type ReminderDraft = Readonly<{
  title: string;
  categories: readonly CategoryKey[];
  places: readonly SavedPlace[];
  radius: number;
}>;

// Rappel pas encore persisté (pas encore d'identifiant).
export type NewReminder = Omit<Reminder, "id">;

export type ReminderDraftProblem = "title" | "places" | "radius";

export class InvalidReminderError extends Error {
  constructor(readonly problems: ReminderDraftProblem[]) {
    super(`Rappel incomplet : ${problems.join(", ")}`);
    this.name = "InvalidReminderError";
  }
}

// Un commerce ne compte que s'il appartient à une catégorie cochée.
export const placesMatchingCategories = (
  places: readonly SavedPlace[],
  categories: readonly CategoryKey[],
): SavedPlace[] => places.filter((p) => categories.includes(p.category));

// Règles de validité d'un rappel : un titre, au moins un commerce précis
// (dans une catégorie cochée) et un rayon strictement positif.
export const validateReminderDraft = (
  draft: ReminderDraft,
): ReminderDraftProblem[] => {
  const problems: ReminderDraftProblem[] = [];
  if (!draft.title.trim()) problems.push("title");
  if (placesMatchingCategories(draft.places, draft.categories).length === 0)
    problems.push("places");
  if (!(draft.radius > 0)) problems.push("radius");
  return problems;
};

// Normalise un brouillon valide, ou lève InvalidReminderError.
export const normalizeReminderDraft = (draft: ReminderDraft): ReminderDraft => {
  const problems = validateReminderDraft(draft);
  if (problems.length > 0) throw new InvalidReminderError(problems);
  return {
    title: draft.title.trim(),
    categories: [...draft.categories],
    places: placesMatchingCategories(draft.places, draft.categories).slice(
      0,
      MAX_PLACES,
    ),
    radius: draft.radius,
  };
};

// Factory : fabrique un nouveau rappel actif à partir d'un brouillon.
export const createReminder = (
  draft: ReminderDraft,
  now: number,
): NewReminder => ({
  ...normalizeReminderDraft(draft),
  status: "active",
  createdAt: now,
  completedAt: null,
});

// Modifie le contenu d'un rappel existant (statut et dates inchangés).
export const reviseReminder = (
  reminder: Reminder,
  draft: ReminderDraft,
): Reminder => ({ ...reminder, ...normalizeReminderDraft(draft) });

// Transitions d'état de l'agrégat (renvoient un nouvel objet : immuabilité).
export const completeReminder = (reminder: Reminder, now: number): Reminder => ({
  ...reminder,
  status: "done",
  completedAt: now,
});

export const reopenReminder = (reminder: Reminder): Reminder => ({
  ...reminder,
  status: "active",
  completedAt: null,
});

export const isActive = (reminder: Reminder): boolean =>
  reminder.status === "active";

// Surveillé par le geofencing : rappel actif avec au moins un lieu précis.
export const isWatchable = (reminder: Reminder): boolean =>
  isActive(reminder) && reminder.places.length > 0;
