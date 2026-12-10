// Présentation des catégories du domaine : libellés et emojis affichés.
import { CATEGORY_KEYS, CategoryKey } from "@/domain/places/Category";

const DISPLAY: Record<CategoryKey, { label: string; emoji: string }> = {
  bakery: { label: "Boulangerie", emoji: "🥖" },
  supermarket: { label: "Supermarché", emoji: "🛒" },
  convenience: { label: "Supérette", emoji: "🏪" },
  pharmacy: { label: "Pharmacie", emoji: "💊" },
  butcher: { label: "Boucherie", emoji: "🥩" },
  greengrocer: { label: "Primeur", emoji: "🥦" },
};

// Catégories proposées à l'utilisateur, dans l'ordre d'affichage.
export const CATEGORIES = CATEGORY_KEYS.map((key) => ({ key, ...DISPLAY[key] }));

export const getCategoryLabel = (key: CategoryKey | null): string =>
  key ? DISPLAY[key].label : "";

export const getCategoryEmoji = (key: CategoryKey | null): string =>
  key ? DISPLAY[key].emoji : "📍";

export const getCategoryLabels = (keys: readonly CategoryKey[]): string =>
  keys.map((k) => getCategoryLabel(k)).join(", ");
