import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CakeSlice, UtensilsCrossed, Wheat } from "lucide-react";
import { ContentReviewBanner } from "@/components/layout/content-review-banner";
import { aboutContentMeta } from "@/data/about-content";
import { serverServices } from "@/services/server";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Our story",
  description:
    "Learn about D Sams Oven & Table — a bakery, restaurant and celebration kitchen in Okposi, bringing bread, meals and cakes together under one roof.",
  path: "/about",
  image: "/images/bakery-table.jpg",
  imageAlt: "Bread and baked goods arranged on a table",
  keywords: ["D Sams story", "bakery and restaurant Okposi"],
});

const story = [
  "Some moments call for a loaf to share. Others call for a generous meal, a slice of cake, or an excuse to gather a few favourite people. At D Sams, we make room for all of them at one table.",
  "The oven and the table are at the heart of what we do. One suggests the anticipation of something baking; the other, the pleasure of sitting down together. Bread, meals and celebration cakes are different chapters of the same warm invitation.",
  "Whether you are picking up a loaf, booking a table, or planning something special, we want every visit to feel welcoming, generous and worth making time for.",
];

const collections = [
  { title: "From the oven", description: "Explore bread, from everyday loaves to bakes for a bigger table.", href: "/bread", action: "Explore bread", Icon: Wheat, number: "01" },
  { title: "Around the table", description: "Browse the restaurant menu and imagine a meal worth making time for.", href: "/restaurant", action: "See the menu", Icon: UtensilsCrossed, number: "02" },
  { title: "For the occasion", description: "Find cake and pastry inspiration, or start a custom celebration enquiry.", href: "/cakes", action: "Discover cakes", Icon: CakeSlice, number: "03" },
];

export default async function AboutPage() {
  const business = await serverServices.businessInfo.getBusinessInfo();
  return (
    <>
      {!aboutContentMeta.ownerApproved ? (
        <ContentReviewBanner detail="Our story text is being finalised with the business owner. Wording here may change before publication." />
      ) : null}
      <header className="container-page py-12 sm:py-16 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="eyebrow text-ember">About {business.name}</p>
            <h1 className="display-title mt-5 text-5xl sm:text-6xl lg:text-7xl">
              From the oven.
              <br />
              To the table.
              <br />
              <span className="text-ember">For the moment.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-8 text-muted">{business.description}</p>
            <p className="mt-5 font-display text-2xl text-cocoa">{business.tagline}</p>
            <Link
              href="#our-story"
              className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full border border-cocoa/20 px-6 text-sm font-semibold hover:bg-shell focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember"
            >
              Read our story
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
          <figure className="relative pb-9 pl-4 sm:pl-8">
            <div className="relative aspect-[4/4.3] overflow-hidden rounded-t-[8rem] rounded-b-3xl bg-shell">
              <Image
                src="/images/bakery-table.jpg"
                alt="Bread and baked goods arranged on a table"
                fill
                sizes="(min-width: 1024px) 48vw, 100vw"
                className="object-cover"
                priority
              />
            </div>
            <figcaption className="absolute bottom-0 left-0 max-w-[85%] rounded-2xl border border-line bg-paper px-6 py-5 shadow-card">
              <p className="font-display text-2xl">Good food. Warm moments.</p>
            </figcaption>
          </figure>
        </div>
      </header>
      <section
        id="our-story"
        aria-labelledby="story-heading"
        className="scroll-mt-28 border-y border-line bg-paper py-12 sm:py-16 lg:py-20"
      >
        <div className="container-page grid gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">
          <div>
            <p className="eyebrow text-ember">Our story</p>
            <h2 id="story-heading" className="mt-4 font-display text-4xl leading-tight sm:text-5xl">
              Different cravings.
              <br />
              One warm welcome.
            </h2>
          </div>
          <div className="space-y-6 text-base leading-8 text-muted">
            {story.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>
      <section aria-labelledby="collections-heading" className="container-page py-12 sm:py-16 lg:py-20">
        <p className="eyebrow text-ember">Explore D Sams</p>
        <h2 id="collections-heading" className="mt-4 font-display text-4xl sm:text-5xl">
          One name. A few lovely possibilities.
        </h2>
        <div className="mt-9 grid gap-5 md:grid-cols-3">
          {collections.map(({ title, description, href, action, Icon, number }) => (
            <article key={href} className="flex flex-col rounded-3xl border border-line bg-paper p-7">
              <div className="flex items-center justify-between">
                <Icon aria-hidden="true" className="h-7 w-7 text-ember" />
                <span aria-hidden="true" className="font-display text-3xl text-muted/50">
                  {number}
                </span>
              </div>
              <h3 className="mt-7 font-display text-3xl">{title}</h3>
              <p className="mb-6 mt-4 text-sm leading-7 text-muted">{description}</p>
              <Link
                href={href}
                className="mt-auto inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold text-ember underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember"
              >
                {action}
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </article>
          ))}
        </div>
      </section>
      <section aria-labelledby="about-enquiry-heading" className="container-page pb-12 lg:pb-20">
        <div className="rounded-[2rem] bg-cocoa px-6 py-10 text-cream sm:p-12 lg:flex lg:items-center lg:justify-between lg:gap-12">
          <div className="max-w-2xl">
            <p className="eyebrow text-honey">Something in mind?</p>
            <h2 id="about-enquiry-heading" className="mt-4 font-display text-4xl leading-tight">
              Start with a little inspiration.
            </h2>
            <p className="mt-4 text-sm leading-7 text-cream/80">
              Tell us about a celebration, custom cake, catering need or special gathering—we are happy to help you plan
              it.
            </p>
          </div>
          <Link
            href="/enquiries"
            className="mt-7 inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-cream px-6 text-sm font-semibold text-cocoa hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-honey lg:mt-0"
          >
            Explore enquiries
            <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}