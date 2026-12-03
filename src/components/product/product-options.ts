import type { EnquiryType, Product, SelectedVariation } from "@/types";

/** Include every mandatory choice; optional groups can also be left unselected. */
export function productPriceRange(product: Product) {
  let minimum = product.price;
  let maximum = product.price;
  for (const variation of product.variations ?? []) {
    const deltas = variation.options.map((option) => option.priceDelta);
    if (!variation.required) deltas.push(0);
    if (deltas.length === 0) continue;
    minimum += Math.min(...deltas);
    maximum += Math.max(...deltas);
  }
  return { minimum, maximum };
}

export function requiresEnquiry(product: Product) {
  return Boolean(product.enquiryOnly) || product.availability === "pre-order";
}

export function productCollection(product: Product) {
  if (product.kind === "cake" || product.kind === "pastry") {
    return { href: "/cakes", name: "Cakes & pastries" };
  }
  if (product.kind === "bread" || product.categoryId === "bread-bundles") {
    return { href: "/bread", name: "Bread shop" };
  }
  return { href: "/restaurant", name: "Restaurant" };
}

export function productEnquiryHref(product: Product, selections: SelectedVariation[] = []) {
  const type: EnquiryType =
    product.kind === "cake" || product.kind === "pastry"
      ? "custom-cake"
      : product.kind === "bread" || product.categoryId === "bread-bundles"
        ? "bulk-bread"
        : "restaurant";
  const query = new URLSearchParams({ type, product: product.slug });
  if (selections.length > 0) {
    query.set("options", selections.map((selection) => `${selection.variationName}: ${selection.optionName}`).join("; "));
  }
  return `/enquiries?${query.toString()}`;
}
