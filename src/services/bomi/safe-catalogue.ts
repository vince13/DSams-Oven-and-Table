import { CatalogueUnavailableError } from "./catalogue";
import { serverServices } from "@/services/server";
import type { Product, ProductCategory } from "@/types";

export async function loadCatalogueSnapshot(): Promise<{
  available: boolean;
  products: Product[];
  categories: ProductCategory[];
}> {
  try {
    const [products, categories] = await Promise.all([
      serverServices.catalogue.listProducts(),
      serverServices.catalogue.listCategories(),
    ]);
    return { available: true, products, categories };
  } catch (error) {
    if (error instanceof CatalogueUnavailableError) {
      return { available: false, products: [], categories: [] };
    }
    throw error;
  }
}

export async function loadProductBySlug(slug: string): Promise<Product | undefined> {
  return serverServices.catalogue.getProductBySlug(slug);
}
