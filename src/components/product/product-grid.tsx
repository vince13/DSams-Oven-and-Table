import type { Product, ProductCategory } from "@/types";
import { getCategory } from "@/data/categories";
import { ProductCard } from "@/components/product/product-card";

export function ProductGrid({
  products,
  categories,
  priorityCount = 0,
  className,
}: {
  products: Product[];
  categories?: ProductCategory[];
  priorityCount?: number;
  className?: string;
}) {
  if (products.length === 0) return null;

  return (
    <div
      className={className ?? "grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"}
    >
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          categoryName={
            categories?.find((category) => category.id === product.categoryId)?.name ??
            getCategory(product.categoryId)?.name
          }
          priority={index < priorityCount}
        />
      ))}
    </div>
  );
}
