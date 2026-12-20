import type { Product } from "@/types";

export class StaleCatalogueError extends Error {
  readonly status = 409;
  readonly code: "stale_catalogue" | "unavailable";
  constructor(code: "stale_catalogue" | "unavailable", message: string) {
    super(message);
    this.name = "StaleCatalogueError";
    this.code = code;
  }
}

export function variantIdsFor(product: Product): string[] {
  const options = product.variations?.find((variation) => variation.id === "bomi-variant")?.options;
  if (options && options.length > 0) return options.map((option) => option.id);
  return product.defaultVariantId ? [product.defaultVariantId] : [];
}

/** Revalidate identity, variant and availability against the live BOMI catalogue. */
export function assertLiveCatalogueItems(
  products: Product[],
  items: Array<{ productId?: string; variantId?: string; quantity?: number }>,
) {
  for (const item of items) {
    if (!item.productId || item.productId.startsWith("prod-")) {
      throw new StaleCatalogueError(
        "stale_catalogue",
        "Demonstration products cannot be ordered on the connected storefront.",
      );
    }
    const product = products.find((candidate) => candidate.id === item.productId);
    if (!product) {
      throw new StaleCatalogueError("stale_catalogue", "A product is no longer in the current catalogue.");
    }
    if (product.enquiryOnly || product.availability === "sold-out") {
      throw new StaleCatalogueError("unavailable", `${product.name} cannot be ordered right now.`);
    }
    if (!item.variantId || !variantIdsFor(product).includes(item.variantId)) {
      throw new StaleCatalogueError("stale_catalogue", `Please choose a current option for ${product.name}.`);
    }
  }
}
