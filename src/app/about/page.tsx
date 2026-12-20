import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CakeSlice, UtensilsCrossed, Wheat } from "lucide-react";
import { serverServices } from "@/services/server";
import { pageMetadata } from "@/lib/seo";
import { bomiStorefrontConfigured } from "@/services/bomi/config";

export const metadata: Metadata = pageMetadata({
  title: "Our story",
  description:
    "Explore the D Sams Oven & Table brand concept and an explicitly proposed story, ready for business review and editing.",
  path: "/about",
  image: "/images/bakery-table.jpg",
  imageAlt: "Bread and baked goods arranged on a table",
  keywords: ["D Sams story", "bakery and restaurant concept"],
});

// Proposed editorial copy: edit here after the business supplies and approves its story.
// This is a brand direction, not a claim about founders, history, sourcing or operations.
const proposedStory = [
  "Some moments call for a loaf to share. Others call for a generous meal, a slice of cake, or an excuse to gather a few favourite people. The idea behind this proposed story is simple: make room for all of them at one table.",
  "For D Sams Oven & Table, the oven and the table offer a natural way to tell that story. One suggests the anticipation of something baking; the other, the pleasure of sitting down together. Bread, meals and celebration cakes become different chapters of the same warm invitation.",
  "This is a starting point for the brand’s voice, not its documented history. The people, beginnings and everyday details that make D Sams its own can be woven in once the business shares and approves them.",
];

const collections = [
  { title: "From the oven", description: "Explore bread, from everyday loaves to bakes for a bigger table.", href: "/bread", action: "Explore bread", Icon: Wheat, number: "01" },
  { title: "Around the table", description: "Browse the restaurant menu and imagine a meal worth making time for.", href: "/restaurant", action: "See the menu", Icon: UtensilsCrossed, number: "02" },
  { title: "For the occasion", description: "Find cake and pastry inspiration, or start a custom celebration enquiry.", href: "/cakes", action: "Discover cakes", Icon: CakeSlice, number: "03" },
];

export default async function AboutPage() {
  const business = await serverServices.businessInfo.getBusinessInfo();
  const connected = bomiStorefrontConfigured();
  return (
    <>
      <header className="container-page py-12 sm:py-16 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div><p className="eyebrow text-ember">About {business.name}</p><h1 className="display-title mt-5 text-5xl sm:text-6xl lg:text-7xl">From the oven.<br />To the table.<br /><span className="text-ember">For the moment.</span></h1><p className="mt-6 max-w-lg text-base leading-8 text-muted">{business.description}</p><p className="mt-5 font-display text-2xl text-cocoa">{business.tagline}</p><Link href="#proposed-story" className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full border border-cocoa/20 px-6 text-sm font-semibold hover:bg-shell focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember">Read the proposed story<ArrowUpRight aria-hidden="true" className="h-4 w-4" /></Link></div>
          <figure className="relative pb-9 pl-4 sm:pl-8"><div className="relative aspect-[4/4.3] overflow-hidden rounded-t-[8rem] rounded-b-3xl bg-shell"><Image src="/images/bakery-table.jpg" alt="Bread and baked goods arranged on a table, used as illustrative brand imagery" fill sizes="(min-width: 1024px) 48vw, 100vw" className="object-cover" priority /></div><figcaption className="absolute bottom-0 left-0 max-w-[85%] rounded-2xl border border-line bg-paper px-6 py-5 shadow-card"><p className="font-display text-2xl">Good food. Warm moments.</p><p className="mt-2 text-xs leading-5 text-muted">Illustrative imagery, not a verified business photograph.</p></figcaption></figure>
        </div>
      </header>
      <section id="proposed-story" aria-labelledby="story-heading" className="scroll-mt-28 border-y border-line bg-paper py-12 sm:py-16 lg:py-20">
        <div className="container-page grid gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">
          <div><p className="eyebrow text-ember">A story taking shape</p><h2 id="story-heading" className="mt-4 font-display text-4xl leading-tight sm:text-5xl">Different cravings.<br />One warm welcome.</h2><div className="mt-7 rounded-2xl border border-honey/50 bg-honey-light/20 p-5"><h3 className="text-sm font-semibold text-ember">Proposed story · editable draft</h3><p className="mt-2 text-sm leading-7 text-muted">This copy is an editorial proposal for business review, not an established account of D Sams’ history. No founding date, founder biography, awards, sourcing claims or service promises are being asserted.</p></div></div>
          <div className="space-y-6 text-base leading-8 text-muted">{proposedStory.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}<p className="border-l-2 border-ember pl-5 text-sm leading-7"><strong className="font-semibold text-cocoa">To make it their own:</strong> the business can replace this draft with its confirmed beginnings, the people behind the name and the details it wants guests to know. All story text remains editable in this page’s source.</p></div>
        </div>
      </section>
      <section aria-labelledby="collections-heading" className="container-page py-12 sm:py-16 lg:py-20">
        <p className="eyebrow text-ember">Explore D Sams</p><h2 id="collections-heading" className="mt-4 font-display text-4xl sm:text-5xl">One name. A few lovely possibilities.</h2>
        <div className="mt-9 grid gap-5 md:grid-cols-3">{collections.map(({ title, description, href, action, Icon, number }) => <article key={href} className="flex flex-col rounded-3xl border border-line bg-paper p-7"><div className="flex items-center justify-between"><Icon aria-hidden="true" className="h-7 w-7 text-ember" /><span aria-hidden="true" className="font-display text-3xl text-muted/50">{number}</span></div><h3 className="mt-7 font-display text-3xl">{title}</h3><p className="mb-6 mt-4 text-sm leading-7 text-muted">{description}</p><Link href={href} className="mt-auto inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold text-ember underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember">{action}<ArrowUpRight aria-hidden="true" className="h-4 w-4" /></Link></article>)}</div>
      </section>
      <section aria-labelledby="about-enquiry-heading" className="container-page pb-12 lg:pb-20"><div className="rounded-[2rem] bg-cocoa px-6 py-10 text-cream sm:p-12 lg:flex lg:items-center lg:justify-between lg:gap-12"><div className="max-w-2xl"><p className="eyebrow text-honey">Something in mind?</p><h2 id="about-enquiry-heading" className="mt-4 font-display text-4xl leading-tight">Start with a little inspiration.</h2><p className="mt-4 text-sm leading-7 text-cream/80">{connected ? "Send an enquiry for a celebration or gathering. Enquiry handling is not live yet, so this form does not yet reach the business inbox." : "Try a demo enquiry for a celebration or gathering. Fictitious information only; this preview does not send anything to the business."}</p></div><Link href="/enquiries" className="mt-7 inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-cream px-6 text-sm font-semibold text-cocoa hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-honey lg:mt-0">Explore enquiries<ArrowUpRight aria-hidden="true" className="h-4 w-4" /></Link></div></section>
    </>
  );
}
