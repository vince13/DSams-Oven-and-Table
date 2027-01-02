import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CakeSlice,
  Check,
  Clock3,
  Mail,
  MapPin,
  Phone,
  ShoppingBag,
  Truck,
  UtensilsCrossed,
  Wheat,
} from "lucide-react";
import type { Metadata } from "next";
import { serverServices } from "@/services/server";
import { CatalogueAvailabilityNotice } from "@/components/catalogue/catalogue-availability";
import { catalogueIsBrowseable } from "@/lib/catalogue-availability";
import { loadCatalogueSnapshot } from "@/services/bomi/safe-catalogue";
import { formatPrice } from "@/lib/format";
import { ProductGrid } from "@/components/product/product-grid";
import { SectionHeading } from "@/components/ui/section-heading";
import { pageMetadata } from "@/lib/seo";
import { bomiStorefrontConfigured } from "@/services/bomi/config";
import { PAYMENT_INTEGRATION_SHORT } from "@/lib/customer-messaging";
import { hoursAreConfirmed, loadStorefrontSiteContent } from "@/services/bomi/site-content";
import { loadAppDeployments } from "@/services/bomi/deployments";
import { defaultMomentsBasePath, publishedMomentsPlacements } from "@/lib/moments-placement";
import { loadMomentsEvents } from "@/services/bomi/moments";
import { renderApprovedPlacement } from "@/components/apps/app-placement-registry";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "D Sams Oven & Table | Bakery, Restaurant & Celebrations",
  description:
    "Fresh bread, beautiful cakes and generous food—made under one roof in Okposi, Ebonyi State.",
  path: "/",
  image: "/images/hero-bread.jpg",
  imageAlt: "Three rustic seeded loaves of bread resting on a dark bakery table",
  fullTitle: true,
  keywords: [
    "D Sams Oven & Table",
    "bakery Okposi",
    "restaurant Ebonyi State",
    "celebration cakes",
    "fresh bread",
  ],
});

export default async function HomePage() {
  const [snapshot, business, siteContent, deployment] = await Promise.all([
    loadCatalogueSnapshot(),
    serverServices.businessInfo.getBusinessInfo(),
    loadStorefrontSiteContent(),
    loadAppDeployments(),
  ]);
  const momentsPlacements = [
    ...publishedMomentsPlacements(deployment, "page_section"),
    ...publishedMomentsPlacements(deployment, "embedded_component"),
    ...publishedMomentsPlacements(deployment, "contextual_action"),
  ];
  const momentsBasePath = defaultMomentsBasePath(deployment);
  const momentsResult = momentsPlacements.length > 0 ? await loadMomentsEvents() : null;
  const { products, categories } = snapshot;
  const browseable = catalogueIsBrowseable(snapshot.availability);
  const connected = bomiStorefrontConfigured();
  const confirmedHours = hoursAreConfirmed(siteContent.openingHoursNote)
    ? siteContent.openingHoursNote
    : "";
  const bestsellers = products.filter((product) => product.bestseller).slice(0, 4);
  const featuredDishes = products
    .filter((product) => product.kind === "restaurant" && product.featured)
    .slice(0, 4);
  const breads = products
    .filter((product) => product.kind === "bread")
    .slice(0, 3);
  const cakes = products
    .filter((product) => product.kind === "cake")
    .slice(0, 3);
  const bundle = products.find((product) => product.slug === "the-sunday-table-bundle");

  const categoryCards = [
    {
      title: "The Restaurant",
      copy: "Comforting plates, generous portions and familiar flavours.",
      href: "/restaurant",
      image: "/images/jollof-rice.jpg",
      alt: "A colourful plate of jollof rice",
      icon: UtensilsCrossed,
      label: "Dine · collect · delivery",
    },
    {
      title: "The Bread Shop",
      copy: "Everyday loaves, slow-proved specialities and morning bakes.",
      href: "/bread",
      image: "/images/hero-bread.jpg",
      alt: "Rustic seeded bread loaves with wheat stalks",
      icon: Wheat,
      label: "Fresh from the oven",
    },
    {
      title: "Cakes & Pastries",
      copy: "Something beautiful for a birthday, a thank-you or Tuesday.",
      href: "/cakes",
      image: "/images/strawberry-cake.jpg",
      alt: "A light strawberry cake with cream and fresh fruit",
      icon: CakeSlice,
      label: "Made for your moment",
    },
  ];

  return (
    <>
    <CatalogueAvailabilityNotice
      availability={snapshot.availability}
      refreshedAt={snapshot.refreshedAt}
    />
      <section className="relative overflow-hidden bg-cream">
        <div
          aria-hidden
          className="absolute -left-40 top-36 h-[30rem] w-[30rem] rounded-full border border-honey/20"
        />
        <div className="container-page relative grid gap-10 pb-12 pt-10 sm:pb-16 sm:pt-14 lg:grid-cols-[1.03fr_0.97fr] lg:items-center lg:gap-14 lg:pb-20 lg:pt-20">
          <div className="relative z-10 max-w-[620px]">
            <p className="eyebrow flex items-center gap-2.5 text-ember">
              <span aria-hidden className="h-px w-7 bg-ember" />
              Bakery · Restaurant · Celebrations
            </p>
            <h1 className="display-title mt-6 text-balance text-[3.65rem] leading-[0.94] text-cocoa sm:text-7xl lg:text-[5.15rem]">
              The oven is on.
              <br />
              The table is
              <em className="font-light italic text-ember"> ready.</em>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-muted sm:text-lg sm:leading-8">
              Fresh bread, beautiful cakes and generous food—made under one roof,
              with the warmth that belongs at a shared table.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/restaurant"
                className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-ember px-7 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(150,60,36,0.2)] transition-colors hover:bg-ember-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember active:scale-[0.98]"
              >
                Explore the menu
                <ArrowRight aria-hidden className="h-4 w-4" />
              </Link>
              <Link
                href="/bread"
                className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full border border-cocoa/20 px-7 text-sm font-semibold text-cocoa transition-colors hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
              >
                Shop fresh bread
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2.5 border-t border-line pt-5">
              {["Baked fresh", "Made to order", "Collection & delivery"].map(
                (item) => (
                  <span
                    key={item}
                    className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted"
                  >
                    <Check aria-hidden className="h-3.5 w-3.5 text-sage" />
                    {item}
                  </span>
                ),
              )}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[560px] lg:mx-0 lg:ml-auto">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[11rem_11rem_1.5rem_1.5rem] bg-shell shadow-[0_25px_70px_rgba(75,50,27,0.14)]">
              <Image
                src="/images/hero-bread.jpg"
                alt="Three rustic seeded loaves of bread resting on a dark bakery table"
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 47vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-cocoa/30 via-transparent to-transparent" />
            </div>

            <div className="absolute -bottom-4 left-3 right-3 flex items-center gap-3 rounded-2xl border border-line bg-paper/95 p-3.5 shadow-soft backdrop-blur sm:-bottom-5 sm:left-8 sm:right-8">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                <Image
                  src="/images/cinnamon-rolls.jpg"
                  alt="Fresh cinnamon rolls"
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-ember">
                  Fresh from the oven
                </p>
                <p className="mt-0.5 truncate text-sm font-semibold text-cocoa">
                  Something warm is waiting
                </p>
              </div>
              <Link
                href="/bread"
                aria-label="Browse fresh bakery items"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cocoa text-white transition-colors hover:bg-ember focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
              >
                <ArrowUpRight aria-hidden className="h-4 w-4" />
              </Link>
            </div>

            <div className="absolute -right-3 top-12 hidden rotate-3 flex-col items-center justify-center rounded-full bg-honey px-4 py-3 text-center text-cocoa shadow-soft sm:flex">
              <Wheat aria-hidden className="h-4 w-4" />
              <span className="mt-1 text-[9px] font-bold uppercase leading-3 tracking-[0.12em]">
                Good food
                <br />
                warm moments
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-shell/70">
        <div className="container-page flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
            One kitchen. Three ways to gather.
          </p>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
            <Link
              href="/restaurant"
              className="group flex items-center gap-2 text-xs font-semibold text-cocoa transition-colors hover:text-ember"
            >
              <UtensilsCrossed aria-hidden className="h-4 w-4" />
              Restaurant
              <ArrowRight aria-hidden className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/bread"
              className="group flex items-center gap-2 text-xs font-semibold text-cocoa transition-colors hover:text-ember"
            >
              <Wheat aria-hidden className="h-4 w-4" />
              Bakery
              <ArrowRight aria-hidden className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/cakes"
              className="group flex items-center gap-2 text-xs font-semibold text-cocoa transition-colors hover:text-ember"
            >
              <CakeSlice aria-hidden className="h-4 w-4" />
              Cakes
              <ArrowRight aria-hidden className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/enquiries?type=custom-cake"
              className="group flex items-center gap-2 text-xs font-semibold text-cocoa transition-colors hover:text-ember"
            >
              <ShoppingBag aria-hidden className="h-4 w-4" />
              Custom orders
              <ArrowRight aria-hidden className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </section>

      <section className="container-page py-16 sm:py-20 lg:py-24">
        <SectionHeading
          eyebrow="Explore D Sams"
          title={
            <>
              One address. Every kind of{" "}
              <em className="font-light italic text-ember">good.</em>
            </>
          }
          description="Start with the table, the bread or the cake. Every path leads to something made with care."
          action={
            <Link
              href="/about"
              className="inline-flex items-center gap-2 text-sm font-semibold text-ember underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
            >
              Meet D Sams
              <ArrowUpRight aria-hidden className="h-4 w-4" />
            </Link>
          }
        />

        <div className="mt-9 grid gap-5 md:grid-cols-3">
          {categoryCards.map((card) => (
            <Link
              key={card.title}
              href={card.href}
              className="group relative overflow-hidden rounded-[1.4rem] bg-cocoa focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember"
            >
              <div className="relative aspect-[4/5] sm:aspect-[4/4.7]">
                <Image
                  src={card.image}
                  alt={card.alt}
                  fill
                  sizes="(max-width: 768px) 92vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-cocoa via-cocoa/25 to-transparent" />
              </div>
              <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-honey">
                  <card.icon aria-hidden className="h-3.5 w-3.5" />
                  {card.label}
                </div>
                <h3 className="mt-2 font-display text-3xl tracking-tight">{card.title}</h3>
                <p className="mt-2 max-w-xs text-sm leading-6 text-white/65">{card.copy}</p>
                <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-white">
                  Step inside
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/30 transition-colors group-hover:bg-white group-hover:text-cocoa">
                    <ArrowRight aria-hidden className="h-3.5 w-3.5" />
                  </span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {momentsResult
        ? momentsPlacements.map((placement) => (
            <Fragment key={placement.placementId}>
              {renderApprovedPlacement(placement, {
                result: momentsResult,
                basePath: momentsBasePath,
              })}
            </Fragment>
          ))
        : null}

      {browseable && bestsellers.length > 0 ? (
      <section className="border-y border-line bg-paper py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="Everyone's favourites"
            title="The ones people come back for."
            description={
              connected
                ? "Dishes and bakes our guests order again and again."
                : "A small taste of the most-loved dishes and bakes across the business."
            }
            action={
              <Link
                href="/restaurant"
                className="inline-flex items-center gap-2 rounded-full border border-cocoa/20 px-5 py-2.5 text-sm font-semibold text-cocoa transition-colors hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
              >
                Browse the menu
                <ArrowRight aria-hidden className="h-4 w-4" />
              </Link>
            }
          />
          <ProductGrid
            products={bestsellers}
            categories={categories}
            className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
          />
        </div>
      </section>
      ) : null}

      <section className="overflow-hidden bg-shell py-16 sm:py-20 lg:py-24">
        <div className="container-page grid items-center gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:gap-20">
          <div className="relative mx-auto w-full max-w-[540px] lg:mx-0">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[9rem_9rem_1.3rem_1.3rem]">
              <Image
                src="/images/bakery-table.jpg"
                alt="Fresh breads arranged across a bakery table"
                fill
                sizes="(max-width: 1024px) 90vw, 43vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-4 -right-2 rounded-2xl bg-cocoa p-5 text-white shadow-soft sm:-right-6 sm:p-6">
              <p className="font-display text-4xl font-light text-honey">Daily</p>
              <p className="mt-1 max-w-28 text-[10px] font-semibold uppercase leading-4 tracking-[0.13em] text-white/55">
                Fresh bread and pastries
              </p>
            </div>
          </div>

          <div>
            <p className="eyebrow text-ember">From the bread shop</p>
            <h2 className="display-title mt-3 max-w-xl text-4xl text-cocoa sm:text-5xl">
              A simple loaf. Done properly.
            </h2>
            <p className="mt-5 max-w-xl text-base leading-7 text-muted">
              Bread sits at the heart of D Sams. From a soft everyday loaf to a
              seeded crust made for slow breakfasts, the bakery is designed
              to make the everyday feel considered.
            </p>

            {browseable && breads.length > 0 ? (
            <div className="mt-8 divide-y divide-line border-y border-line">
              {breads.map((bread) => (
                <Link
                  key={bread.id}
                  href={`/products/${bread.slug}`}
                  className="group flex items-center gap-4 py-3.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
                >
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-line">
                    <Image
                      src={bread.image.src}
                      alt={bread.image.alt}
                      fill
                      sizes="56px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-cocoa transition-colors group-hover:text-ember">
                      {bread.name}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted">
                      {bread.shortDescription}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold text-cocoa">
                    {formatPrice(bread.price)}
                  </p>
                  <ArrowRight
                    aria-hidden
                    className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-ember"
                  />
                </Link>
              ))}
            </div>
            ) : null}

            <Link
              href="/bread"
              className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-ember px-6 text-sm font-semibold text-white transition-colors hover:bg-ember-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
            >
              Visit the bread shop
              <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {browseable && featuredDishes.length > 0 ? (
      <section className="bg-paper py-16 sm:py-20 lg:py-24">
        <div className="container-page">
          <SectionHeading
            eyebrow="At the restaurant"
            title={
              <>
                Plates made for{" "}
                <em className="font-light italic text-ember">gathering.</em>
              </>
            }
            description="Breakfast, lunch and dinner—built around familiar comfort and generous hospitality."
            action={
              <Link
                href="/restaurant"
                className="inline-flex items-center gap-2 text-sm font-semibold text-ember underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
              >
                View the full menu
                <ArrowUpRight aria-hidden className="h-4 w-4" />
              </Link>
            }
          />
          <ProductGrid
            products={featuredDishes}
            categories={categories}
            className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
          />
        </div>
      </section>
      ) : null}

      <section className="overflow-hidden bg-cocoa py-16 text-white sm:py-20 lg:py-24">
        <div className="container-page grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div>
            <p className="eyebrow text-honey">The cake counter</p>
            <h2 className="display-title mt-3 max-w-xl text-4xl sm:text-5xl lg:text-[3.4rem]">
              A reason to cut
              <em className="font-light italic text-honey"> cake.</em>
            </h2>
            <p className="mt-5 max-w-xl text-base leading-7 text-white/60">
              {connected
                ? "Celebrations, birthdays, weddings, quiet wins. Browse the cake counter or tell us what you have in mind."
                : "Celebrations, birthdays, weddings, quiet wins. Tell us what you have in mind and we will show you how a personal order comes together."}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/cakes"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-honey px-6 text-sm font-bold text-cocoa transition-colors hover:bg-[#e2b665] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey"
              >
                Explore cakes
                <ArrowRight aria-hidden className="h-4 w-4" />
              </Link>
              <Link
                href="/enquiries?type=custom-cake"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/25 px-6 text-sm font-semibold text-white transition-colors hover:border-white/60 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey"
              >
                Start a custom enquiry
              </Link>
            </div>

            {browseable && cakes.length > 0 ? (
            <div className="mt-9 grid gap-3 border-t border-white/10 pt-6 sm:grid-cols-3">
              {cakes.map((cake) => (
                <Link
                  key={cake.id}
                  href={`/products/${cake.slug}`}
                  className="group flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey"
                >
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-white/10">
                    <Image
                      src={cake.image.src}
                      alt={cake.image.alt}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-white/85 transition-colors group-hover:text-honey">
                      {cake.name}
                    </p>
                    <p className="mt-0.5 text-[10px] text-white/65">
                      From {formatPrice(cake.price)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
            ) : null}
          </div>

          <div className="relative mx-auto w-full max-w-[500px] lg:mx-0 lg:ml-auto">
            <div className="relative aspect-[5/6] overflow-hidden rounded-[10rem_10rem_1.5rem_1.5rem] border border-white/10">
              <Image
                src="/images/vanilla-cake.jpg"
                alt="A finished celebration cake with decorative details"
                fill
                sizes="(max-width: 1024px) 90vw, 42vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-5 left-4 w-44 overflow-hidden rounded-[1.2rem] border-4 border-cocoa bg-shell shadow-soft sm:-left-8">
              <div className="relative aspect-square">
                <Image
                  src="/images/croissants.jpg"
                  alt="Golden butter croissants"
                  fill
                  sizes="176px"
                  className="object-cover"
                />
              </div>
            </div>
            <div className="absolute -right-3 top-14 flex h-24 w-24 rotate-6 flex-col items-center justify-center rounded-full bg-cream text-center text-cocoa sm:-right-5 sm:h-28 sm:w-28">
              <CakeSlice aria-hidden className="h-4 w-4" />
              <p className="mt-1 px-3 text-[8px] font-bold uppercase leading-3 tracking-[0.12em]">
                Your moment,
                <br />
                your cake
              </p>
            </div>
          </div>
        </div>
      </section>

      {bundle && (
        <section className="container-page py-16 sm:py-20">
          <div className="grid overflow-hidden rounded-[1.75rem] border border-line bg-paper lg:grid-cols-[0.95fr_1.05fr]">
            <div className="relative min-h-[300px] lg:min-h-[410px]">
              <Image
                src={bundle.image.src}
                alt={bundle.image.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
              />
              <span className="absolute left-5 top-5 rounded-full bg-honey px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-cocoa">
                Featured collection
              </span>
            </div>
            <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
              <p className="eyebrow text-ember">For a slower Sunday</p>
              <h2 className="display-title mt-3 text-4xl text-cocoa sm:text-5xl">
                {bundle.name}
              </h2>
              <p className="mt-4 max-w-lg text-base leading-7 text-muted">
                {bundle.description}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-muted">
                <span>{bundle.servingNote}</span>
                <span className="flex items-center gap-1.5">
                  <Clock3 aria-hidden className="h-3.5 w-3.5" />
                  {bundle.availabilityNote}
                </span>
              </div>
              <div className="mt-8 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center">
                <p className="font-display text-3xl text-cocoa">
                  {formatPrice(bundle.price)}
                </p>
                <Link
                  href={`/products/${bundle.slug}`}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ember px-6 text-sm font-semibold text-white transition-colors hover:bg-ember-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember sm:ml-auto"
                >
                  See the bundle
                  <ArrowRight aria-hidden className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="border-y border-line bg-paper py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="Simple by design"
            title="From our oven to your table."
            description={
              connected
                ? `Ordering should feel as easy as pulling up a chair. Browse the menu, choose collection or delivery, and place a guest order. ${PAYMENT_INTEGRATION_SHORT}`
                : "Ordering should feel as easy as pulling up a chair. Here is how the customer journey works in this preview."
            }
            align="center"
          />
          <div className="mt-11 grid gap-8 sm:grid-cols-3">
            {[
              {
                icon: ShoppingBag,
                number: "01",
                title: "Choose what you love",
                body: "Browse the restaurant, bread shop or cake counter and build one shared order.",
              },
              {
                icon: Clock3,
                number: "02",
                title: "Pick your moment",
                body: connected
                  ? "Choose collection or local delivery and your preferred time."
                  : "Choose collection or local delivery and a preferred time.",
              },
              {
                icon: Truck,
                number: "03",
                title: "We bring it together",
                body: connected
                  ? `Review your order and complete guest checkout. ${PAYMENT_INTEGRATION_SHORT}`
                  : "Review your order and complete the preview checkout.",
              },
            ].map((step) => (
              <div key={step.number} className="relative border-t border-line pt-6 text-center">
                <span className="absolute -top-3 left-1/2 flex h-6 w-6 -translate-x-1/2 items-center justify-center rounded-full bg-paper text-[10px] font-bold text-ember ring-1 ring-line">
                  {step.number}
                </span>
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-shell text-ember">
                  <step.icon aria-hidden className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-2xl tracking-tight text-cocoa">
                  {step.title}
                </h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-muted">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-10 text-center text-[11px] text-muted">
            {connected
              ? "Prices, availability and fulfilment options are shown in the catalogue and at checkout."
              : "All prices, availability and timings are illustrative preview data."}
          </p>
        </div>
      </section>

      <section className="container-page py-16 sm:py-20 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
          <div className="relative order-2 lg:order-1">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.4rem]">
              <Image
                src="/images/chef-kitchen.jpg"
                alt="A chef preparing food in a professional kitchen"
                fill
                sizes="(max-width: 1024px) 92vw, 46vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-7 right-4 max-w-[220px] rounded-2xl bg-ember p-5 text-white shadow-soft sm:right-8">
              <p className="font-display text-2xl leading-tight">Care in the details.</p>
              <p className="mt-2 text-[11px] leading-5 text-white/70">
                From the first mix to the final plate.
              </p>
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <p className="eyebrow text-ember">The D Sams idea</p>
            <h2 className="display-title mt-3 max-w-lg text-4xl text-cocoa sm:text-5xl">
              More than a meal. A place to belong.
            </h2>
            <p className="mt-5 max-w-xl text-base leading-7 text-muted">
              D Sams Oven &amp; Table brings the bakery and restaurant together:
              the craft of the oven, the generosity of a shared table and the care
              that turns an ordinary visit into a good memory.
            </p>
            <div className="mt-7 space-y-3">
              {[
                "Thoughtful food, prepared with consistency.",
                "Warm hospitality for every kind of guest.",
                "A bakery and kitchen that hold one standard.",
              ].map((item) => (
                <p key={item} className="flex items-start gap-2.5 text-sm text-cocoa/75">
                  <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
                  {item}
                </p>
              ))}
            </div>
            <Link
              href="/about"
              className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full border border-cocoa/20 px-6 text-sm font-semibold text-cocoa transition-colors hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
            >
              Read our story
              <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-shell py-16 sm:py-20">
        <div className="container-page grid overflow-hidden rounded-[1.75rem] border border-line bg-paper lg:grid-cols-[1.04fr_0.96fr]">
          <div className="p-7 sm:p-10 lg:p-12">
            <p className="eyebrow text-ember">Come to the table</p>
            <h2 className="display-title mt-3 max-w-md text-4xl text-cocoa sm:text-5xl">
              Find us. We&apos;ll keep you a seat.
            </h2>
            <p className="mt-4 max-w-lg text-base leading-7 text-muted">
              Find us in {business.locationDisplay}. Call or email to speak
              with the team, or send an enquiry.{" "}
              {confirmedHours
                ? `Opening hours: ${confirmedHours}. For directions, see our contact page.`
                : `Find us in ${business.locationDisplay}. Hours and directions are on our contact page.`}
            </p>

            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-ember">
                  Opening hours
                </p>
                {confirmedHours ? (
                  <p className="mt-3 text-sm text-muted">{confirmedHours}</p>
                ) : connected ? (
                  <p className="mt-3 text-sm text-muted">{business.hoursNote || "See our contact page for opening hours."}</p>
                ) : (
                  <>
                    <dl className="mt-3 space-y-2 text-sm">
                      {business.openingHours.map((entry) => (
                        <div key={entry.days} className="flex justify-between gap-4">
                          <dt className="text-muted">{entry.days}</dt>
                          <dd className="font-medium text-cocoa">{entry.hours}</dd>
                        </div>
                      ))}
                    </dl>
                    <p className="mt-2 text-[10px] text-muted">Sample hours only</p>
                  </>
                )}
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-ember">
                  Find us
                </p>
                <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-muted">
                  <MapPin aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-cocoa" />
                  {business.locationDisplay}
                </p>
                <p className="mt-2 flex items-start gap-2 text-sm leading-6 text-muted">
                  <Phone aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-cocoa" />
                  <a
                    href={`tel:${business.phoneDisplay.replace(/\s/g, "").replace(/^0/, "+234")}`}
                    className="underline-offset-4 hover:text-ember hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
                  >
                    {business.phoneDisplay}
                  </a>
                </p>
                <p className="mt-2 flex items-start gap-2 text-sm leading-6 text-muted">
                  <Mail aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-cocoa" />
                  <a
                    href={`mailto:${business.emailDisplay}`}
                    className="break-all underline-offset-4 hover:text-ember hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
                  >
                    {business.emailDisplay}
                  </a>
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/contact"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-cocoa px-6 text-sm font-semibold text-white transition-colors hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
              >
                Contact &amp; location
                <ArrowRight aria-hidden className="h-4 w-4" />
              </Link>
              <Link
                href="/enquiries"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-cocoa/20 px-6 text-sm font-semibold text-cocoa transition-colors hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
              >
                Send an enquiry
              </Link>
            </div>
          </div>
          <div className="relative min-h-[300px] overflow-hidden bg-[#ded4c3]">
            <div
              aria-hidden
              className="absolute inset-0 opacity-45"
              style={{
                backgroundImage:
                  "linear-gradient(#bcae98 1px, transparent 1px), linear-gradient(90deg, #bcae98 1px, transparent 1px)",
                backgroundSize: "46px 46px",
              }}
            />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-br from-cream/20 to-cocoa/10" />
            <div
              aria-hidden
              className="absolute -left-12 top-20 h-20 w-[130%] -rotate-12 border-y border-[#b7a78e]"
            />
            <div
              aria-hidden
              className="absolute left-16 top-0 h-[120%] w-14 rotate-12 border-x border-[#b7a78f]"
            />
            <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-2xl border border-white/70 bg-paper/95 px-6 py-5 text-center shadow-soft">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ember text-white">
                <MapPin aria-hidden className="h-5 w-5" />
              </span>
              <p className="mt-3 font-display text-xl text-cocoa">{connected ? "Our location" : "Find us"}</p>
              <p className="mt-1 max-w-xs text-xs leading-5 text-muted">{business.locationDisplay}</p>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(business.locationDisplay)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-10 items-center justify-center rounded-full bg-ember px-5 text-xs font-semibold text-white hover:bg-ember-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
              >
                Open in Google Maps
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
