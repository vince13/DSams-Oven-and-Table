import type { CartItem, Product, SelectedVariation } from "../types";
import { createLineId, unitPriceFor } from "./format";

export function clampQuantity(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error("Choose a valid quantity between 1 and 99.");
  }
  return Math.max(1, Math.min(99, Math.trunc(value)));
}

export function defaultSelections(product: Product): SelectedVariation[] {
  return (product.variations ?? [])
    .filter((variation) => variation.required && variation.options.length > 0)
    .map((variation) => {
      const option = variation.options[0];
      return {
        variationId: variation.id,
        variationName: variation.name,
        optionId: option.id,
        optionName: option.name,
        priceDelta: option.priceDelta,
      };
    });
}

/** Only catalogue IDs are accepted; supplied labels and price deltas are never trusted. */
function rebuildSelections(product: Product, input: unknown): SelectedVariation[] {
  if (!Array.isArray(input)) throw new Error("Please choose valid product options.");
  const selected = new Map<string, string>();
  for (const entry of input) {
    if (!entry || typeof entry !== "object" ||
        typeof entry.variationId !== "string" || typeof entry.optionId !== "string" ||
        selected.has(entry.variationId)) {
      throw new Error("Please choose each product option only once.");
    }
    const variation = product.variations?.find((item) => item.id === entry.variationId);
    if (!variation?.options.some((option) => option.id === entry.optionId)) {
      throw new Error(`An option for ${product.name} is no longer available. Please add it again.`);
    }
    selected.set(entry.variationId, entry.optionId);
  }

  return (product.variations ?? []).flatMap((variation) => {
    const optionId = selected.get(variation.id);
    if (!optionId) {
      if (variation.required) throw new Error(`Choose ${variation.name} for ${product.name}.`);
      return [];
    }
    const option = variation.options.find((candidate) => candidate.id === optionId)!;
    return [{
      variationId: variation.id,
      variationName: variation.name,
      optionId: option.id,
      optionName: option.name,
      priceDelta: option.priceDelta,
    }];
  });
}

/** The caller must supply the current catalogue product, not a persisted product snapshot. */
export function createCartItem(
  product: Product,
  selections: SelectedVariation[],
  quantity: number,
): CartItem {
  if (product.enquiryOnly || !["available", "limited", "pre-order"].includes(product.availability)) {
    throw new Error(`${product.name} cannot be ordered online. Please choose another item or send an enquiry.`);
  }
  const selectedVariations = rebuildSelections(product, selections);
  const unitPrice = unitPriceFor(product.price, selectedVariations);
  if (!Number.isSafeInteger(unitPrice) || unitPrice < 0 || product.currency !== "NGN") {
    throw new Error(`${product.name} does not have a valid online price.`);
  }
  const variantSelection = selectedVariations.find((item) => item.variationId === "bomi-variant");
  return {
    lineId: createLineId(product.id, selectedVariations),
    productId: product.id,
    slug: product.slug,
    name: product.name,
    kind: product.kind,
    image: { ...product.image },
    quantity: clampQuantity(quantity),
    unitPrice,
    currency: product.currency,
    selectedVariations,
    variantId: variantSelection?.optionId ?? product.defaultVariantId,
  };
}

export function rebuildCartItem(input: unknown, products: readonly Product[]): CartItem {
  if (!input || typeof input !== "object" || !("productId" in input)) {
    throw new Error("This cart item is invalid. Please remove it and add it again.");
  }
  const product = products.find((candidate) => candidate.id === input.productId);
  if (!product) throw new Error("A product is no longer in the catalogue. Please remove it from your cart.");
  const record = input as Record<string, unknown>;
  // rebuildSelections validates this untrusted value at runtime.
  return createCartItem(product, record.selectedVariations as SelectedVariation[], record.quantity as number);
}

/** Restoration drops invalid lines; submission rejects them so nothing is silently ordered. */
export function rebuildCartItems(input: unknown, products: readonly Product[], strict = false): CartItem[] {
  if (!Array.isArray(input)) throw new Error("The cart items are invalid. Please rebuild your cart.");
  const lines = new Map<string, CartItem>();
  for (const raw of input) {
    let item: CartItem;
    try {
      item = rebuildCartItem(raw, products);
    } catch (error) {
      if (strict) throw error;
      continue;
    }
    const existing = lines.get(item.lineId);
    if (existing) existing.quantity = clampQuantity(existing.quantity + item.quantity);
    else lines.set(item.lineId, item);
  }
  return [...lines.values()];
}
