import { bomiStorefrontConfigured } from "./config";
import { CatalogueUnavailableError } from "./catalogue";
import {
  loadBrowsableMappedCatalogue,
  resetCatalogueResilienceCache,
} from "./catalogue-resilience";
import { serverServices } from "@/services/server";
import type { Product, ProductCategory } from "@/types";

export type CatalogueSnapshotAvailability = "healthy" | "degraded" | "unavailable";

export interface CatalogueSnapshot {
  availability: CatalogueSnapshotAvailability;
  products: Product[];
  categories: ProductCategory[];
  refreshedAt: string | null;
}

export { resetCatalogueResilienceCache };

export async function loadCatalogueSnapshot(): Promise<CatalogueSnapshot> {
  if (!bomiStorefrontConfigured()) {
    const [products, categories] = await Promise.all([
      serverServices.catalogue.listProducts(),
      serverServices.catalogue.listCategories(),
    ]);
    return {
      availability: "healthy",
      products,
      categories,
      refreshedAt: null,
    };
  }

  try {
    const result = await loadBrowsableMappedCatalogue();
    return {
      availability: result.mode === "healthy" ? "healthy" : "degraded",
      products: result.mapped.products,
      categories: result.mapped.categories,
      refreshedAt: result.refreshedAt ? new Date(result.refreshedAt).toISOString() : null,
    };
  } catch (error) {
    if (error instanceof CatalogueUnavailableError) {
      return {
        availability: "unavailable",
        products: [],
        categories: [],
        refreshedAt: null,
      };
    }
    throw error;
  }
}

export async function loadProductBySlug(slug: string): Promise<Product | undefined> {
  return serverServices.catalogue.getProductBySlug(slug);
}