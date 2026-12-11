// Langage omniprésent : les catégories de commerces qu'un rappel peut viser.
// Les libellés / emojis (présentation) et les tags OpenStreetMap
// (infrastructure) sont définis dans leurs couches respectives.
export const CATEGORY_KEYS = [
  "bakery",
  "supermarket",
  "convenience",
  "pharmacy",
  "butcher",
  "greengrocer",
] as const;

export type CategoryKey = (typeof CATEGORY_KEYS)[number];

export const isCategoryKey = (value: unknown): value is CategoryKey =>
  typeof value === "string" &&
  (CATEGORY_KEYS as readonly string[]).includes(value);
