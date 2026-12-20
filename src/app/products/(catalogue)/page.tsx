import type { Metadata } from "next";
import { CataloguePage } from "@/components/catalogue/catalogue-page";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Explore the Collection",
  description:
    "Browse D Sams restaurant dishes, bread, cakes, pastries and bundles.",
  path: "/products",
  image: "/images/bakery-table.jpg",
  imageAlt: "A generous spread of freshly baked bread and food to share",
  keywords: ["D Sams menu", "restaurant and bakery catalogue"],
});

export default function ProductsPage() {
  return <CataloguePage collection="all" />;
}
