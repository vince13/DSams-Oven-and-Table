import { formatPrice } from "@/lib/format";
import { productPriceRange } from "@/components/product/product-options";
import type { Product, ProductCategory } from "@/types";

export type MenuChapterId = "kitchen" | "bread" | "cakes" | "bundles";

export interface MenuPriceDisplay {
  label: string;
  qualifier: string | null;
}

export interface MenuAvailabilityBadge {
  text: string;
  tone: "limited" | "pre-order" | "consultation" | "sold-out";
}

export interface MenuEntry {
  product: Product;
  price: MenuPriceDisplay;
  summary: string | null;
  variationSummary: string | null;
  statusBadge: MenuAvailabilityBadge | null;
  secondaryStatus: string | null;
}

export interface MenuCategorySection {
  category: ProductCategory;
  chapterId: MenuChapterId;
  items: MenuEntry[];
}

export interface MenuChapter {
  id: MenuChapterId;
  title: string;
  subtitle: string;
  sections: MenuCategorySection[];
  itemCount: number;
}

export interface TvBoard {
  id: string;
  index: number;
  title: string;
  subtitle: string;
  columns: MenuCategorySection[][];
  itemCount: number;
}

const CHAPTER_META: Record<MenuChapterId, { title: string; subtitle: string; order: number }> = {
  kitchen: {
    title: "Kitchen & Drinks",
    subtitle: "Breakfast plates, fragrant rice bowls, grills, local soups and house refreshments.",
    order: 1,
  },
  bread: {
    title: "Bread Shop",
    subtitle: "Daily loaves, seeded specialty bakes, rolls and family bread boxes.",
    order: 2,
  },
  cakes: {
    title: "Cakes, Pastries & Desserts",
    subtitle: "Celebration cakes, morning pastries and sweet finishing touches.",
    order: 3,
  },
  bundles: {
    title: "Table Bundles",
    subtitle: "Curated combinations designed for easy sharing around the table.",
    order: 4,
  },
};

export function resolveChapterId(category: ProductCategory): MenuChapterId {
  if (category.sortOrder >= 300) return "bundles";
  if (category.kind === "bread" || (category.sortOrder >= 100 && category.sortOrder < 200)) {
    return "bread";
  }
  if (category.kind === "cake" || (category.sortOrder >= 200 && category.sortOrder < 300)) {
    return "cakes";
  }
  return "kitchen";
}

export function formatMenuPrice(product: Product): MenuPriceDisplay {
  const { minimum, maximum } = productPriceRange(product);

  if (product.enquiryOnly) {
    if (minimum > 0) {
      return {
        label: `From ${formatPrice(minimum)}`,
        qualifier: "Starting estimate · final price confirmed on consultation",
      };
    }
    return {
      label: "By consultation",
      qualifier: "Final quote confirmed after consultation",
    };
  }

  if (minimum <= 0 && maximum <= 0) {
    return { label: "Price on request", qualifier: null };
  }

  if (minimum === maximum) {
    return { label: formatPrice(minimum), qualifier: null };
  }

  return {
    label: `${formatPrice(minimum)} – ${formatPrice(maximum)}`,
    qualifier: null,
  };
}

export function resolveMenuStatus(product: Product): {
  statusBadge: MenuAvailabilityBadge | null;
  secondaryStatus: string | null;
} {
  if (product.availability === "sold-out") {
    return {
      statusBadge: { text: "Currently unavailable", tone: "sold-out" },
      secondaryStatus: product.enquiryOnly ? "Consultation required" : null,
    };
  }

  if (product.enquiryOnly) {
    return {
      statusBadge: { text: "Consultation required", tone: "consultation" },
      secondaryStatus: product.availability === "pre-order" ? "Pre-order" : product.availability === "limited" ? "Limited availability" : null,
    };
  }

  if (product.availability === "limited") {
    return {
      statusBadge: { text: "Limited availability", tone: "limited" },
      secondaryStatus: null,
    };
  }

  if (product.availability === "pre-order") {
    return {
      statusBadge: { text: "Pre-order", tone: "pre-order" },
      secondaryStatus: null,
    };
  }

  return { statusBadge: null, secondaryStatus: null };
}

export function formatVariationSummary(product: Product): string | null {
  const variations = product.variations?.filter((group) => group.options.length > 0) ?? [];
  if (variations.length === 0) return null;

  const parts = variations.map((group) => {
    const names = group.options.map((opt) => opt.name.trim()).filter(Boolean);
    if (names.length === 0) return group.name;
    if (names.length <= 3) {
      return `${group.name}: ${names.join(", ")}`;
    }
    return `${group.name}: ${names.length} choices`;
  });

  return parts.join(" · ");
}

export function toMenuEntry(product: Product): MenuEntry {
  const summary = product.shortDescription?.trim() || product.description?.trim() || null;
  const { statusBadge, secondaryStatus } = resolveMenuStatus(product);

  return {
    product,
    price: formatMenuPrice(product),
    summary,
    variationSummary: formatVariationSummary(product),
    statusBadge,
    secondaryStatus,
  };
}

export function buildMenuData(
  products: Product[],
  categories: ProductCategory[],
): {
  sections: MenuCategorySection[];
  chapters: MenuChapter[];
  totalItems: number;
} {
  const sortedCategories = [...categories].sort((a, b) => a.sortOrder - b.sortOrder);
  const itemsByCategory = new Map<string, MenuEntry[]>();

  for (const product of products) {
    const bucket = itemsByCategory.get(product.categoryId) ?? [];
    bucket.push(toMenuEntry(product));
    itemsByCategory.set(product.categoryId, bucket);
  }

  const sections: MenuCategorySection[] = [];
  for (const category of sortedCategories) {
    const items = itemsByCategory.get(category.id);
    if (!items || items.length === 0) continue;
    sections.push({
      category,
      chapterId: resolveChapterId(category),
      items,
    });
  }

  const chapterMap = new Map<MenuChapterId, MenuCategorySection[]>();
  for (const section of sections) {
    const list = chapterMap.get(section.chapterId) ?? [];
    list.push(section);
    chapterMap.set(section.chapterId, list);
  }

  const chapters: MenuChapter[] = (Object.keys(CHAPTER_META) as MenuChapterId[])
    .sort((a, b) => CHAPTER_META[a].order - CHAPTER_META[b].order)
    .flatMap((id) => {
      const chapterSections = chapterMap.get(id);
      if (!chapterSections || chapterSections.length === 0) return [];
      const itemCount = chapterSections.reduce((sum, sec) => sum + sec.items.length, 0);
      return [
        {
          id,
          title: CHAPTER_META[id].title,
          subtitle: CHAPTER_META[id].subtitle,
          sections: chapterSections,
          itemCount,
        },
      ];
    });

  const totalItems = sections.reduce((sum, sec) => sum + sec.items.length, 0);
  return { sections, chapters, totalItems };
}

function estimateEntryWeight(entry: MenuEntry): number {
  return (
    1.0 +
    (entry.summary ? 0.65 : 0) +
    (entry.variationSummary || entry.price.qualifier ? 0.45 : 0) +
    (entry.statusBadge ? 0.3 : 0)
  );
}

function estimateSectionWeight(section: MenuCategorySection): number {
  const headerWeight = 1.4;
  return (
    headerWeight +
    section.items.reduce((sum, entry) => sum + estimateEntryWeight(entry), 0)
  );
}

function splitOversizedSection(section: MenuCategorySection, maxWeight: number): MenuCategorySection[] {
  if (estimateSectionWeight(section) <= maxWeight || section.items.length <= 2) {
    return [section];
  }

  const chunks: MenuCategorySection[] = [];
  let current: MenuEntry[] = [];
  let currentWeight = 1.4;

  for (const entry of section.items) {
    const entryWeight = estimateEntryWeight(entry);

    if (current.length > 0 && currentWeight + entryWeight > maxWeight) {
      chunks.push({
        ...section,
        items: current,
      });
      current = [entry];
      currentWeight = 1.4 + entryWeight;
    } else {
      current.push(entry);
      currentWeight += entryWeight;
    }
  }

  if (current.length > 0) {
    chunks.push({
      ...section,
      items: current,
    });
  }

  return chunks;
}

/**
 * Packs non-empty menu sections into balanced 3-column 16:9 boards designed to fit
 * comfortably inside 1280x720, 1366x768, and 1920x1080 without scrolling or clipping.
 *
 * When a larger font scale is selected, `maxColumnWeight` tightens proportionally so
 * items distribute cleanly across additional boards instead of shrinking text or clipping.
 */
export function buildTvBoards(sections: MenuCategorySection[], fontScale = 1): TvBoard[] {
  const safeScale = Number.isFinite(fontScale) ? Math.max(0.9, Math.min(1.5, fontScale)) : 1;
  const BASE_COLUMN_WEIGHT = 13.8;
  const MAX_COLUMN_WEIGHT =
    safeScale <= 1.02
      ? BASE_COLUMN_WEIGHT
      : Math.max(5.8, Math.round((BASE_COLUMN_WEIGHT / Math.pow(safeScale, 1.85)) * 10) / 10);

  const UNITS = sections.flatMap((section) => splitOversizedSection(section, MAX_COLUMN_WEIGHT));

  if (UNITS.length === 0) return [];

  const boardsRaw: MenuCategorySection[][][] = [];
  let activeColumns: MenuCategorySection[][] = [[], [], []];
  let activeWeights = [0, 0, 0];
  let columnIndex = 0;

  for (const unit of UNITS) {
    const unitWeight = estimateSectionWeight(unit);

    while (
      columnIndex < 3 &&
      activeColumns[columnIndex].length > 0 &&
      activeWeights[columnIndex] + unitWeight > MAX_COLUMN_WEIGHT
    ) {
      columnIndex += 1;
    }

    if (columnIndex >= 3) {
      boardsRaw.push(activeColumns);
      activeColumns = [[], [], []];
      activeWeights = [0, 0, 0];
      columnIndex = 0;
    }

    activeColumns[columnIndex].push(unit);
    activeWeights[columnIndex] += unitWeight;
  }

  if (activeColumns.some((col) => col.length > 0)) {
    boardsRaw.push(activeColumns);
  }

  return boardsRaw.map((rawColumns, index) => {
    const columns = rawColumns.filter((col) => col.length > 0);
    const flatSections = columns.flat();
    const chapterIds = Array.from(new Set(flatSections.map((sec) => sec.chapterId)));
    const title = chapterIds.map((id) => CHAPTER_META[id].title).join(" · ");
    const categoryNames = Array.from(new Set(flatSections.map((sec) => sec.category.name)));
    const itemCount = flatSections.reduce((sum, sec) => sum + sec.items.length, 0);

    const firstCat = flatSections[0]?.category.id ?? `screen-${index + 1}`;
    const lastCat = flatSections[flatSections.length - 1]?.category.id ?? firstCat;

    return {
      id: `tv-${index + 1}-${firstCat}-${lastCat}`,
      index,
      title,
      subtitle: categoryNames.join(" · "),
      columns,
      itemCount,
    };
  });
}
