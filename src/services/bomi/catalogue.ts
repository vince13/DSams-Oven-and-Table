import type { ProductCatalogService, MenuService } from "@/services/contracts";
import { loadBrowsableMappedCatalogue } from "./catalogue-resilience";
import { resolveMappedProduct } from "./map-catalogue";
import { websiteProductIdentities } from "./website-identity";

export class CatalogueUnavailableError extends Error {
  constructor(message = "The catalogue is temporarily unavailable. Please try again shortly.") {
    super(message);
    this.name = "CatalogueUnavailableError";
  }
}

async function loadMapped() {
  const { mapped } = await loadBrowsableMappedCatalogue();
  return mapped;
}

export const bomiProductCatalogue: ProductCatalogService = {
  async listProducts(options = {}) {
    let { products } = await loadMapped();
    if (options.kind) products = products.filter((product) => product.kind === options.kind);
    if (options.categoryId) products = products.filter((product) => product.categoryId === options.categoryId);
    if (options.featured !== undefined) {
      products = products.filter((product) => Boolean(product.featured) === options.featured);
    }
    if (options.bestseller !== undefined) {
      products = products.filter((product) => Boolean(product.bestseller) === options.bestseller);
    }
    return products;
  },
  async getProductBySlug(slug) {
    return resolveMappedProduct(await loadMapped(), slug);
  },
  async listCategories() {
    return (await loadMapped()).categories;
  },
  async getRelatedProducts(productId, limit = 4) {
    const { products } = await loadMapped();
    const current = products.find((product) => product.id === productId);
    if (!current) return [];
    return products
      .filter((product) => product.id !== productId)
      .sort((left, right) => Number(right.categoryId === current.categoryId) - Number(left.categoryId === current.categoryId))
      .slice(0, limit);
  },
};

export function knownWebsiteProductSlugs(): string[] {
  return websiteProductIdentities().map((item) => item.slug);
}

export const bomiMenuService: MenuService = {
  async listMenuItems(options = {}) {
    const products = await bomiProductCatalogue.listProducts();
    return products.filter(
      (product) =>
        (product.kind === "restaurant" || product.kind === "drink") &&
        (!options.categoryId || product.categoryId === options.categoryId),
    );
  },
};
