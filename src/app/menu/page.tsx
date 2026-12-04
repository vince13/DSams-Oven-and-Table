import type { Metadata } from "next";
import { Suspense } from "react";
import { MenuPage } from "@/components/menu/menu-page";
import { pageMetadata } from "@/lib/seo";
import { serverServices } from "@/services/server";

export const metadata: Metadata = pageMetadata({
  title: "Full Menu",
  description:
    "Explore the complete D Sams Oven & Table kitchen, bread, cake, pastry, and drinks menu—designed for online viewing, A4 printing, and landscape display.",
  path: "/menu",
  image: "/images/restaurant-table.jpg",
  imageAlt: "D Sams Oven & Table menu selection and dining table",
  keywords: [
    "D Sams Oven & Table menu",
    "Okposi restaurant menu",
    "Ebonyi bakery menu",
    "full menu",
  ],
});

export default async function FullMenuPage() {
  const [products, categories, business] = await Promise.all([
    serverServices.catalogue.listProducts(),
    serverServices.catalogue.listCategories(),
    serverServices.businessInfo.getBusinessInfo(),
  ]);

  return (
    <Suspense
      fallback={
        <div className="container-page py-16 text-sm text-muted">
          Loading full menu…
        </div>
      }
    >
      <MenuPage products={products} categories={categories} business={business} />
    </Suspense>
  );
}
