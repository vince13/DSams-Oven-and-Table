import type { CartItem, Product, SelectedVariation } from "../types";
import { websiteIdentityById } from "../services/bomi/website-identity";
import { clampQuantity, createCartItem, defaultSelections } from "./cart-helpers";

export interface UnresolvedCartItem {
  key: string;
  name: string;
  slug?: string;
  quantity: number;
  reason: string;
  /** Original saved line, kept so a later catalogue recovery can retry the match. */
  saved?: unknown;
}

export interface MigratedCart {
  items: CartItem[];
  unresolvedItems: UnresolvedCartItem[];
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

function uniqueBy<T>(items: readonly T[], predicate: (item: T) => boolean): T | "ambiguous" | undefined {
  const matches = items.filter(predicate);
  if (matches.length === 1) return matches[0];
  if (matches.length > 1) return "ambiguous";
  return undefined;
}

/**
 * Matching rules, applied in order. Ambiguous matches are never guessed.
 * 1. Current BOMI product ID
 * 2. Exact website slug, if unique
 * 3. Saved demonstration product ID → known website slug → unique BOMI product
 */
export function matchCatalogueProduct(
  saved: { productId?: unknown; slug?: unknown },
  products: readonly Product[],
): Product | "ambiguous" | undefined {
  if (typeof saved.productId === "string") {
    const byId = uniqueBy(products, (product) => product.id === saved.productId);
    if (byId) return byId;
  }
  if (typeof saved.slug === "string" && saved.slug.trim()) {
    const bySlug = uniqueBy(products, (product) => product.slug === saved.slug);
    if (bySlug) return bySlug;
  }
  if (typeof saved.productId === "string") {
    const identity = websiteIdentityById(saved.productId);
    if (identity) {
      return uniqueBy(products, (product) => product.slug === identity.slug);
    }
  }
  return undefined;
}

function optionName(value: unknown): string | null {
  const record = asRecord(value);
  return typeof record?.optionName === "string" ? record.optionName.trim().toLowerCase() : null;
}

function matchVariantSelections(
  product: Product,
  saved: Record<string, unknown>,
): SelectedVariation[] | "ambiguous" | undefined {
  const variants = product.variations?.find((variation) => variation.id === "bomi-variant");
  if (!variants) {
    try {
      return defaultSelections(product);
    } catch {
      return undefined;
    }
  }
  if (typeof saved.variantId === "string") {
    const option = variants.options.find((candidate) => candidate.id === saved.variantId);
    if (option) {
      return [
        {
          variationId: variants.id,
          variationName: variants.name,
          optionId: option.id,
          optionName: option.name,
          priceDelta: option.priceDelta,
        },
      ];
    }
  }
  const savedSelections = Array.isArray(saved.selectedVariations) ? saved.selectedVariations : [];
  const rebuilt: SelectedVariation[] = [];
  for (const selection of savedSelections) {
    const record = asRecord(selection);
    if (
      record &&
      typeof record.variationId === "string" &&
      typeof record.optionId === "string"
    ) {
      const variation = product.variations?.find((item) => item.id === record.variationId);
      const option = variation?.options.find((item) => item.id === record.optionId);
      if (variation && option) {
        rebuilt.push({
          variationId: variation.id,
          variationName: variation.name,
          optionId: option.id,
          optionName: option.name,
          priceDelta: option.priceDelta,
        });
      }
    }
  }
  if (rebuilt.length > 0 && rebuilt.length === (product.variations ?? []).filter((item) => item.required).length) {
    return rebuilt;
  }
  const savedNames = savedSelections.map(optionName).filter((name): name is string => Boolean(name));
  if (savedNames.length > 0) {
    const matches = variants.options.filter((option) =>
      savedNames.includes(option.name.trim().toLowerCase()),
    );
    if (matches.length === 1) {
      const option = matches[0];
      return [
        {
          variationId: variants.id,
          variationName: variants.name,
          optionId: option.id,
          optionName: option.name,
          priceDelta: option.priceDelta,
        },
      ];
    }
    if (matches.length > 1) return "ambiguous";
  }
  if (variants.options.length === 1) {
    const option = variants.options[0];
    return [
      {
        variationId: variants.id,
        variationName: variants.name,
        optionId: option.id,
        optionName: option.name,
        priceDelta: option.priceDelta,
      },
    ];
  }
  return savedSelections.length === 0 ? defaultSelections(product) : undefined;
}

function unresolvedFrom(
  saved: Record<string, unknown>,
  reason: string,
  index: number,
): UnresolvedCartItem {
  const quantity =
    typeof saved.quantity === "number" && Number.isFinite(saved.quantity)
      ? Math.max(1, Math.min(99, Math.trunc(saved.quantity)))
      : 1;
  return {
    key: typeof saved.lineId === "string" && saved.lineId ? saved.lineId : `unresolved-${index}`,
    name: typeof saved.name === "string" && saved.name.trim() ? saved.name : "Saved item",
    slug: typeof saved.slug === "string" ? saved.slug : undefined,
    quantity,
    reason,
    saved,
  };
}

/** Restore a saved cart against the current catalogue. Prices always come from the catalogue. */
export function migrateSavedCart(input: unknown, products: readonly Product[]): MigratedCart {
  if (!Array.isArray(input)) {
    throw new Error("The cart items are invalid. Please rebuild your cart.");
  }
  const items: CartItem[] = [];
  const unresolvedItems: UnresolvedCartItem[] = [];
  input.forEach((raw, index) => {
    const saved = asRecord(raw);
    if (!saved) {
      unresolvedItems.push({
        key: `unresolved-${index}`,
        name: "Saved item",
        quantity: 1,
        reason: "This saved cart line could not be read.",
        saved: raw,
      });
      return;
    }
    const product = matchCatalogueProduct(saved, products);
    if (product === "ambiguous") {
      unresolvedItems.push(
        unresolvedFrom(saved, "This item matches more than one current product, so it was not restored.", index),
      );
      return;
    }
    if (!product) {
      unresolvedItems.push(
        unresolvedFrom(saved, "This item is no longer in the current catalogue.", index),
      );
      return;
    }
    const selections = matchVariantSelections(product, saved);
    if (selections === "ambiguous" || !selections) {
      unresolvedItems.push(
        unresolvedFrom(saved, `Please choose the current options for ${product.name} again.`, index),
      );
      return;
    }
    try {
      const quantity = clampQuantity(saved.quantity);
      const item = createCartItem(product, selections, quantity);
      const existing = items.find((candidate) => candidate.lineId === item.lineId);
      if (existing) existing.quantity = clampQuantity(existing.quantity + item.quantity);
      else items.push(item);
    } catch (error) {
      unresolvedItems.push(
        unresolvedFrom(
          saved,
          error instanceof Error ? error.message : `${product.name} cannot be ordered right now.`,
          index,
        ),
      );
    }
  });
  return { items, unresolvedItems };
}
