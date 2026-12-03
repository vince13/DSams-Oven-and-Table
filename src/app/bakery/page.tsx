import type { Metadata } from "next";
import { CataloguePage } from "@/components/catalogue/catalogue-page";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "The Bakery",
  description:
    "Explore bread, pastries and celebration cakes in the D Sams demonstration bakery, with dedicated bread and cake collections.",
  path: "/bakery",
  image: "/images/bakery-table.jpg",
  imageAlt: "A rustic sliced loaf with a golden crust on a bakery table",
  keywords: ["D Sams bakery", "bakery Okposi", "cakes and pastries"],
});

export default function BakeryPage() {
  return <CataloguePage collection="bakery" />;
}
