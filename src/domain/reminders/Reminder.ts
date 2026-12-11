import { CategoryKey } from "@/domain/places/Category";
import { MAX_PLACES, SavedPlace } from "@/domain/places/Place";

export const RADIUS_OPTIONS = [100, 250, 500, 1000, 2000] as const;
export const DEFAULT_RADIUS = 500;

export type ReminderStatus = "active" | "done";

export type Reminder = Readonly<{
  id: string;
  title: string;
  categories: readonly CategoryKey[];
  places: readonly SavedPlace[];
  radius: number;
  status: ReminderStatus;
  createdAt: number;
  completedAt: number | null;
}>;

export type ReminderDraft = Readonly<{
  title: string;
  categories: readonly CategoryKey[];
  places: readonly SavedPlace[];
  radius: number;
}>;

export type NewReminder = Omit<Reminder, "id">;

export type ReminderDraftProblem = "title" | "places" | "radius";

export class InvalidReminderError extends Error {
  constructor(readonly problems: ReminderDraftProblem[]) {
    super(`Rappel incomplet : ${problems.join(", ")}`);
    this.name = "InvalidReminderError";
  }
}

export const placesMatchingCategories = (
  places: readonly SavedPlace[],
  categories: readonly CategoryKey[],
): SavedPlace[] => places.filter((p) => categories.includes(p.category));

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

export const createReminder = (
  draft: ReminderDraft,
  now: number,
): NewReminder => ({
  ...normalizeReminderDraft(draft),
  status: "active",
  createdAt: now,
  completedAt: null,
});

export const reviseReminder = (
  reminder: Reminder,
  draft: ReminderDraft,
): Reminder => ({ ...reminder, ...normalizeReminderDraft(draft) });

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

export const isWatchable = (reminder: Reminder): boolean =>
  isActive(reminder) && reminder.places.length > 0;
