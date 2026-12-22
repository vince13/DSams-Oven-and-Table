import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { CakeSlice, ClipboardList, Wheat } from "lucide-react";
import { EnquirySection } from "@/components/enquiries/enquiry-section";
import { ContactLocationAside } from "@/components/enquiries/contact-location-aside";
import { enquiryTypes } from "@/components/enquiries/enquiry-fields";
import { EnquiryTypeNav } from "@/components/enquiries/enquiry-prefill-client";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Custom orders & enquiries",
  description:
    "Send an enquiry for custom cakes, bulk bread, catering, restaurant questions and events. D Sams Oven & Table will respond using your contact details.",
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
            <h1 className="display-title max-w-3xl text-5xl sm:text-6xl lg:text-7xl">
              A little idea.
              <br />A lovely gathering.
            </h1>
            <div>
              <p className="max-w-xl text-base leading-8 text-muted">
                A cake with a personal touch, bread for a bigger table, or food for a special occasion. Tell us what you
                have in mind and we will get back to you.
              </p>
              <p className="mt-4 text-sm leading-7 text-muted">
                Sending the form is a request for discussion — not a confirmed booking, quote or reservation.
              </p>
            </div>
          </div>
        </div>
      </header>
      <div className="container-page grid items-start gap-10 py-12 lg:grid-cols-[0.72fr_1.5fr] lg:gap-14 lg:py-16">
        <aside aria-label="Planning your enquiry" className="space-y-8">
          <section>
            <p className="eyebrow text-ember">Room for every kind of plan</p>
            <h2 className="mt-3 font-display text-3xl">What are you thinking?</h2>
            <p className="mt-4 text-sm leading-7 text-muted">
              Pick a starting point, then add as much or as little detail as you know. Dates, options and budgets are
              guides only until we confirm them with you.
            </p>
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
              <li className="flex gap-3">
                <CakeSlice aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-ember" />
                <span>
                  <strong className="block font-semibold text-cocoa">For a celebration</strong>
                  Occasion, approximate servings, flavours and any design ideas you have.
                </span>
              </li>
              <li className="flex gap-3">
                <Wheat aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-ember" />
                <span>
                  <strong className="block font-semibold text-cocoa">For a larger order</strong>
                  Preferred products, quantities and a target date or frequency.
                </span>
              </li>
              <li className="flex gap-3">
                <ClipboardList aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-ember" />
                <span>
                  <strong className="block font-semibold text-cocoa">Not sure yet?</strong>
                  Choose “Something else” and describe your idea — optional details can wait.
                </span>
              </li>
            </ul>
          </section>
          <ContactLocationAside />
          <section className="rounded-3xl bg-cocoa p-6 text-cream">
            <p className="eyebrow text-honey">What happens next?</p>
            <h2 className="mt-3 font-display text-2xl">A reference, not a reservation.</h2>
            <p className="mt-4 text-sm leading-7 text-cream/80">
              After you send the form you receive a reference number. Our team reviews your message and contacts you by
              phone or email. Availability and pricing are confirmed separately.
            </p>
          </section>
        </aside>
        <EnquirySection />
      </div>
    </>
  );
}