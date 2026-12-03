import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight, CakeSlice, ClipboardList, Wheat } from "lucide-react";
import { EnquirySection } from "@/components/enquiries/enquiry-section";
import { enquiryTypes } from "@/components/enquiries/enquiry-fields";
import { EnquiryTypeNav } from "@/components/enquiries/enquiry-prefill-client";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Custom orders & enquiries",
  description:
    "Try a local-only enquiry for custom cakes, bulk bread, catering, restaurant questions and events. Fictitious information only; nothing is sent.",
  path: "/enquiries",
  image: "/images/vanilla-cake.jpg",
  imageAlt: "A celebration cake with a creamy finish",
  keywords: ["custom cake enquiry", "bulk bread order", "catering enquiry"],
});

export default function EnquiriesPage() {
  return (
    <>
      <header className="border-b border-line bg-shell/60 py-12 sm:py-16 lg:py-20">
        <div className="container-page">
          <p className="eyebrow text-ember">Custom orders & enquiries</p>
          <div className="mt-5 grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-16">
            <h1 className="display-title max-w-3xl text-5xl sm:text-6xl lg:text-7xl">A little idea.<br />A lovely gathering.</h1>
            <div><p className="max-w-xl text-base leading-8 text-muted">A cake with a personal touch, bread for a bigger table, or food for a special occasion. Explore how an enquiry could come together.</p><p className="mt-4 text-sm font-semibold leading-6 text-ember">Frontend preview only. Use fictitious data; this form does not contact D Sams.</p></div>
          </div>
        </div>
      </header>
      <div className="container-page grid items-start gap-10 py-12 lg:grid-cols-[0.72fr_1.5fr] lg:gap-14 lg:py-16">
        <aside aria-label="Planning your demo enquiry" className="space-y-8">
          <section>
            <p className="eyebrow text-ember">Room for every kind of plan</p>
            <h2 className="mt-3 font-display text-3xl">What are you thinking?</h2>
            <p className="mt-4 text-sm leading-7 text-muted">Pick a starting point, then add as much or as little detail as you know. All dates, options and budgets are unconfirmed requests.</p>
            <Suspense
              fallback={
                <nav aria-label="Enquiry types" className="mt-5 flex flex-wrap gap-2">
                  {enquiryTypes.map((type) => (
                    <Link
                      key={type.value}
                      href={`/enquiries?type=${type.value}`}
                      className="rounded-full border border-line bg-paper px-4 py-2.5 text-sm text-cocoa transition-colors hover:border-ember hover:text-ember focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
                    >
                      {type.label}
                    </Link>
                  ))}
                </nav>
              }
            >
              <EnquiryTypeNav />
            </Suspense>
          </section>
          <section className="rounded-3xl border border-line bg-paper p-6">
            <h2 className="font-display text-2xl">A few helpful details</h2>
            <ul className="mt-5 space-y-5 text-sm leading-6 text-muted">
              <li className="flex gap-3"><CakeSlice aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-ember" /><span><strong className="block font-semibold text-cocoa">For a celebration</strong>A fictional occasion, approximate servings, flavours and design preferences.</span></li>
              <li className="flex gap-3"><Wheat aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-ember" /><span><strong className="block font-semibold text-cocoa">For a larger order</strong>Preferred products, quantities and a sample date or frequency.</span></li>
              <li className="flex gap-3"><ClipboardList aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-ember" /><span><strong className="block font-semibold text-cocoa">Not sure yet?</strong>Choose “Something else” and describe a made-up idea. Optional details can wait.</span></li>
            </ul>
          </section>
          <section className="rounded-3xl bg-cocoa p-6 text-cream">
            <p className="eyebrow text-honey">What happens in this preview?</p>
            <h2 className="mt-3 font-display text-2xl">A reference, not a reservation.</h2>
            <p className="mt-4 text-sm leading-7 text-cream/80">The demo adapter saves a record in this browser and creates a local reference. No team is notified, and no reply, availability or price is promised.</p>
            <Link href="/contact" className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-honey-light underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-honey">Contact details & location<ArrowUpRight aria-hidden="true" className="h-4 w-4" /></Link>
          </section>
        </aside>
        <EnquirySection />
      </div>
    </>
  );
}
