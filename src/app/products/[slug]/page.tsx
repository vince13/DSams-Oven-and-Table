import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock3, MapPin, ShieldCheck } from "lucide-react";
import { serverServices } from "@/services/server";
import { bomiStorefrontConfigured } from "@/services/bomi/config";
import { knownWebsiteProductSlugs } from "@/services/bomi/catalogue";
import { loadCatalogueSnapshot, loadProductBySlug } from "@/services/bomi/safe-catalogue";
import { formatPrice } from "@/lib/format";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductPurchase } from "@/components/product/product-purchase";
import { requiresEnquiry } from "@/components/product/product-options";
import { ProductGrid } from "@/components/product/product-grid";
import { JsonLd } from "@/components/seo/json-ld";
import { PAYMENT_INTEGRATION_SHORT } from "@/lib/customer-messaging";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, productSchema } from "@/lib/structured-data";
import type { ProductKind } from "@/types";

export const dynamic = "force-dynamic";
export const dynamicParams = true;

export async function generateStaticParams() {
  const slugs = new Set(bomiStorefrontConfigured() ? knownWebsiteProductSlugs() : []);
  const snapshot = await loadCatalogueSnapshot();
  for (const product of snapshot.products) slugs.add(product.slug);
  return [...slugs].map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  let product;
  try {
    product = await loadProductBySlug(slug);
  } catch {
    return {
      title: "Catalogue unavailable",
      robots: { index: false, follow: false },
    };
  }
  if (!product) {
    return {
      title: "Product not found",
      robots: { index: false, follow: false },
    };
  }
  return pageMetadata({
    title: product.name,
    description: product.description,
    path: `/products/${product.slug}`,
    image: product.image.src,
    imageAlt: product.image.alt,
    keywords: [product.name, product.kind, "D Sams menu"],
  });
}

const sectionForKind: Record<ProductKind, { label: string; href: string }> = {
  restaurant: { label: "Restaurant", href: "/restaurant" },
  drink: { label: "Restaurant", href: "/restaurant" },
  bread: { label: "Bread Shop", href: "/bread" },
  bundle: { label: "Collections", href: "/bread" },
  cake: { label: "Cakes & Pastries", href: "/cakes" },
  pastry: { label: "Cakes & Pastries", href: "/cakes" },
};

function availabilityCopy(status: string) {
  if (status === "limited") return "Limited availability";
  if (status === "sold-out") return "Sold out";
  if (status === "pre-order") return "Made to order by consultation";
  return "Available now";
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let product;
  try {
    product = await loadProductBySlug(slug);
  } catch {
    return (
      <section className="container-page py-20 text-center sm:py-28">
        <p className="eyebrow text-ember">Catalogue unavailable</p>
        <h1 className="display-title mt-4 text-4xl sm:text-5xl">This product cannot be shown just now.</h1>
        <p className="mx-auto mt-6 max-w-lg text-base leading-8 text-muted">
          Online ordering is not open yet. The catalogue is temporarily unavailable and this product cannot be shown right now.
        </p>
      </section>
    );
  }
  if (!product) notFound();

  const snapshot = await loadCatalogueSnapshot();
  const [related, business] = await Promise.all([
    snapshot.availability !== "unavailable"
      ? serverServices.catalogue.getRelatedProducts(product.id, 4)
      : Promise.resolve([]),
    serverServices.businessInfo.getBusinessInfo(),
  ]);
  const categories = snapshot.categories;
  const category = categories.find((item) => item.id === product.categoryId);
  const section = sectionForKind[product.kind];

  return (
    <>
      <JsonLd
        data={[
          productSchema(product),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: section.label, path: section.href },
            { name: product.name, path: `/products/${product.slug}` },
          ]),
        ]}
      />
      <section className="bg-paper pb-14 pt-6 sm:pb-18 sm:pt-8">
        <div className="container-page">
          <nav aria-label="Breadcrumb" className="mb-7 sm:mb-9">
            <ol className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted">
              <li>
                <Link
                  href={section.href}
                  className="transition-colors hover:text-ember focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
                >
                  {section.label}
                </Link>
              </li>
              <li aria-hidden>/</li>
              {category && (
                <>
                  <li>{category.name}</li>
                  <li aria-hidden>/</li>
                </>
              )}
              <li aria-current="page" className="text-cocoa">
                {product.name}
              </li>
            </ol>
          </nav>

          <div className="grid gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14 xl:gap-20">
            <div className="lg:sticky lg:top-32 lg:h-fit">
              <div className="mb-3 flex flex-wrap gap-2">
                <span className="rounded-full bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-cocoa shadow-sm ring-1 ring-line">
                  {availabilityCopy(product.availability)}
                </span>
                {product.bestseller && (
                  <span className="rounded-full bg-cocoa px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    Bestseller
                  </span>
                )}
              </div>
              <ProductGallery
                image={product.image}
                gallery={product.gallery}
                name={product.name}
                showDemoBadge={!bomiStorefrontConfigured()}
              />
              {product.galleryNote && (
                <p className="mt-3 rounded-xl border border-honey/40 bg-honey-light/20 p-3 text-xs leading-5 text-muted">
                  {product.galleryNote}
                </p>
              )}
            </div>

            <div className="flex flex-col justify-center py-2 lg:py-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full bg-shell px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-ember">
                  {category?.name ?? product.kind}
                </span>
                <span className="text-xs font-medium text-muted">
                  {product.availabilityNote ?? (bomiStorefrontConfigured() ? "From our menu" : "Preview listing")}
                </span>
              </div>

              <h1 className="display-title mt-5 text-5xl text-cocoa sm:text-6xl">
                {product.name}
              </h1>
              {!requiresEnquiry(product) && (
                <p className="mt-4 font-display text-2xl font-medium text-ember">
                  {product.variations?.length ? (
                    <span className="text-sm font-body font-semibold text-muted">From </span>
                  ) : null}
                  {formatPrice(product.price)}
                </p>
              )}

              <p className="mt-5 text-base leading-8 text-muted">{product.description}</p>

              {product.servingNote && (
                <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-muted">
                  {product.servingNote}
                </p>
              )}

              <div className="my-7 h-px bg-line" />

              <ProductPurchase product={product} connected={bomiStorefrontConfigured()} />

              <div className="mt-8 grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
                <div className="flex gap-3 text-sm">
                  <MapPin aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-ember" />
                  <div>
                    <p className="font-semibold text-cocoa">Collection available</p>
                    <p className="mt-0.5 text-xs leading-5 text-muted">
                      {business.locationDisplay}. We confirm collection time when your order is accepted.
                    </p>
                  </div>
                </div>
                <div className="flex gap-3 text-sm">
                  <Clock3 aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-ember" />
                  <div>
                    <p className="font-semibold text-cocoa">Local delivery</p>
                    <p className="mt-0.5 text-xs leading-5 text-muted">
                      {bomiStorefrontConfigured()
                        ? "Delivery areas and timing are confirmed at checkout."
                        : "Delivery timing is shown at checkout in preview mode."}
                    </p>
                  </div>
                </div>
              </div>

              <p className="mt-5 flex gap-2 text-[11px] leading-5 text-muted">
                <ShieldCheck aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
                {bomiStorefrontConfigured()
                  ? `Prices and availability come from our live menu. ${PAYMENT_INTEGRATION_SHORT}`
                  : "Preview listing for layout and navigation testing."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-line bg-cream py-14 sm:py-18">
          <div className="container-page">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow text-ember">You may also like</p>
                <h2 className="display-title mt-2 text-3xl text-cocoa sm:text-4xl">
                  More from the same table.
                </h2>
              </div>
              <Link
                href={section.href}
                className="inline-flex items-center gap-2 text-sm font-semibold text-ember underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
              >
                <ArrowLeft aria-hidden className="h-4 w-4" />
                Back to {section.label}
              </Link>
            </div>
            <ProductGrid
              products={related}
              categories={categories}
              className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
            />
          </div>
        </section>
      )}
    </>
  );
}
