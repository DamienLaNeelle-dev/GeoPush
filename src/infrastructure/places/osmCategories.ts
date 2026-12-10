import { CategoryKey } from "@/domain/places/Category";

// Traduction catégorie du domaine <-> tag OpenStreetMap.
export const OSM_TAGS: Record<CategoryKey, { tag: string; value: string }> = {
  bakery: { tag: "shop", value: "bakery" },
  supermarket: { tag: "shop", value: "supermarket" },
  convenience: { tag: "shop", value: "convenience" },
  pharmacy: { tag: "amenity", value: "pharmacy" },
  butcher: { tag: "shop", value: "butcher" },
  greengrocer: { tag: "shop", value: "greengrocer" },
};

// Libellé de repli quand un commerce OSM n'a pas de nom.
export const UNNAMED_LABELS: Record<CategoryKey, string> = {
  bakery: "Boulangerie",
  supermarket: "Supermarché",
  convenience: "Supérette",
  pharmacy: "Pharmacie",
  butcher: "Boucherie",
  greengrocer: "Primeur",
};

export const categoryOfTags = (
  tags: Record<string, string>,
): CategoryKey | undefined =>
  (Object.keys(OSM_TAGS) as CategoryKey[]).find(
    (key) => tags[OSM_TAGS[key].tag] === OSM_TAGS[key].value,
  );

export const unnamed = (key: CategoryKey) => `${UNNAMED_LABELS[key]} (sans nom)`;
