import { demoProducts } from "@/data/products";
import { productCategories } from "@/data/categories";
import type { Product, ProductCategory } from "@/types";
import type { ProductCatalogService } from "@/services/contracts";

function clone<T>(value: T): T {
  return structuredClone(value);
}

export const demoProductCatalogue: ProductCatalogService = {
  async listProducts(options = {}) {
    let products = [...demoProducts];

    if (options.kind) products = products.filter((p) => p.kind === options.kind);
    if (options.categoryId)
      products = products.filter((p) => p.categoryId === options.categoryId);
    if (options.featured !== undefined)
      products = products.filter((p) => Boolean(p.featured) === options.featured);
    if (options.bestseller !== undefined)
      products = products.filter((p) => Boolean(p.bestseller) === options.bestseller);

    return clone(products);
  },

  async getProductBySlug(slug) {
    const product = demoProducts.find((item) => item.slug === slug);
    return product ? clone(product) : undefined;
  },

  async listCategories(): Promise<ProductCategory[]> {
    return clone(productCategories);
  },

  async getRelatedProducts(productId, limit = 4) {
    const current = demoProducts.find((item) => item.id === productId);
    if (!current) return [];

    const sameCategory = demoProducts.filter(
      (item) => item.id !== productId && item.categoryId === current.categoryId,
    );
    const sameKind = demoProducts.filter(
      (item) => item.id !== productId && item.kind === current.kind,
    );
    const unique = [...sameCategory, ...sameKind].filter(
      (item, index, array) => array.findIndex((candidate) => candidate.id === item.id) === index,
    );

    return clone(unique.slice(0, limit));
  },
};
