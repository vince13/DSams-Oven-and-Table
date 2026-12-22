import type { Metadata } from "next";
import { Suspense } from "react";
import { MenuPage } from "@/components/menu/menu-page";
import { pageMetadata } from "@/lib/seo";
import { serverServices } from "@/services/server";
import { loadCatalogueSnapshot } from "@/services/bomi/safe-catalogue";

export const dynamic = "force-dynamic";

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
  const [snapshot, business] = await Promise.all([
    loadCatalogueSnapshot(),
    serverServices.businessInfo.getBusinessInfo(),
  ]);
  const { products, categories } = snapshot;

  return (
    <Suspense
      fallback={
        <div className="container-page py-16 text-sm text-muted">
          Loading full menu…
        </div>
      }
    >
      {!snapshot.available ? (
        <p className="container-page py-16 text-sm leading-7 text-muted">Online ordering is not open yet. The catalogue is temporarily unavailable — please try again later or contact us to enquire.</p>
      ) : (
        <MenuPage products={products} categories={categories} business={business} />
      )}
    </Suspense>
  );
}
