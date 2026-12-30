import type { ProductKind } from "@/types";

/**
 * Commerce category slug → website collection kind.
 * Keep aligned with `src/data/categories.ts` (same slugs as BOMI `category_slug`).
 */
const CATEGORY_SLUG_KIND: Record<string, ProductKind | "all"> = {
  breakfast: "all",
  lunch: "all",
  rice: "all",
  mains: "all",
  soups: "all",
  proteins: "all",
  sides: "all",
  snacks: "all",
  drinks: "drink",
  loaves: "bread",
  "specialty-bread": "bread",
  "bread-rolls": "bread",
  "bread-bundles": "bread",
  "birthday-cakes": "cake",
  "celebration-cakes": "cake",
  "event-cakes": "cake",
  pastries: "cake",
  desserts: "cake",
  bundles: "bundle",
};

export function productKindForCategorySlug(categorySlug: string): ProductKind | null {
  const mapped = CATEGORY_SLUG_KIND[categorySlug];
  if (!mapped) return null;
  if (mapped === "all") return "restaurant";
  return mapped;
}