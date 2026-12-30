import type { Product } from "@/types";
import type { Collection } from "@/components/catalogue/catalogue-page";

/** Eligible products for each customer-facing collection route (after BOMI mapping). */
export function productsForCollection(collection: Collection, products: Product[]): Product[] {
  if (collection === "all") return products;
  if (collection === "restaurant") {
    return products.filter(
      (product) =>
        product.kind === "restaurant" ||
        product.kind === "drink" ||
        (product.kind === "bundle" && product.categoryId !== "bread-bundles"),
    );
  }
  return products.filter((product) => {
    if (collection === "bakery") {
      return ["bread", "cake", "pastry"].includes(product.kind) || product.categoryId === "bread-bundles";
    }
    if (collection === "bread") return product.kind === "bread" || product.categoryId === "bread-bundles";
    if (collection === "cakes") return product.kind === "cake" || product.kind === "pastry";
    return true;
  });
}