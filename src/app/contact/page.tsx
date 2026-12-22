import type { Metadata } from "next";
import { Clock3, Mail, MapPin, Phone } from "lucide-react";
import { serverServices } from "@/services/server";
import { ContactLocationAside } from "@/components/enquiries/contact-location-aside";
import { EnquirySection } from "@/components/enquiries/enquiry-section";
import { pageMetadata } from "@/lib/seo";
import { hoursAreConfirmed, loadStorefrontSiteContent } from "@/services/bomi/site-content";

export const metadata: Metadata = pageMetadata({
  title: "Contact & location",
  description:
    "Find D Sams Oven & Table at Court Area Okposi, Ohaozara LGA, Ebonyi State, view phone and email, or send an enquiry.",
  path: "/contact",
  image: "/images/restaurant-interior.jpg",
  imageAlt: "A warm, inviting restaurant dining room",
  keywords: ["D Sams contact", "Okposi restaurant location", "Ebonyi bakery"],
});

function mapsSearchUrl(location: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
}

export default async function ContactPage() {
  const business = await serverServices.businessInfo.getBusinessInfo();
  const siteContent = await loadStorefrontSiteContent();
  const confirmedHours = hoursAreConfirmed(siteContent.openingHoursNote)
    ? siteContent.openingHoursNote
    : "";
  const mapsUrl = mapsSearchUrl(business.locationDisplay);

  return (
    <>
      <header className="border-b border-line bg-shell/60 py-12 sm:py-16 lg:py-20">
        <div className="container-page grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-16">
          <div>
            <p className="eyebrow text-ember">Contact & location</p>
            <h1 className="display-title mt-5 text-5xl sm:text-6xl lg:text-7xl">
              Let’s find a
              <br />
              place at the table.
            </h1>
          </div>
          <div>
            <p className="max-w-xl leading-8 text-muted">Contact details for {business.name}.</p>
            <p className="mt-4 text-sm font-semibold leading-6 text-ember">
              {confirmedHours ? `Open ${confirmedHours}.` : "Call or message us to confirm today’s opening hours."}
            </p>
          </div>
        </div>
      </header>
      <section aria-labelledby="contact-details-heading" className="container-page py-12 lg:py-16">
        <h2 id="contact-details-heading" className="sr-only">
          Business contact details
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              title: "Phone",
              value: business.phoneDisplay,
              Icon: Phone,
              href: `tel:${business.phoneDisplay.replace(/\s/g, "").replace(/^0/, "+234")}`,
            },
            { title: "Email", value: business.emailDisplay, Icon: Mail, href: `mailto:${business.emailDisplay}` },
            { title: "Find us", value: business.locationDisplay, Icon: MapPin, href: undefined },
          ].map(({ title, value, Icon, href }) => (
            <div key={title} className="min-w-0 rounded-3xl border border-line bg-paper p-6 sm:p-7">
              <Icon aria-hidden="true" className="h-6 w-6 text-ember" />
              <h3 className="mt-5 font-display text-2xl">{title}</h3>
              <p className="mt-3 break-words text-sm leading-7 text-muted">
                {href ? (
                  <a
                    href={href}
                    className="underline underline-offset-4 hover:text-ember focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember"
                  >
                    {value}
                  </a>
                ) : (
                  value
                )}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="relative flex min-h-80 flex-col items-center justify-center overflow-hidden rounded-3xl border border-line bg-shell p-8 text-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-40"
              style={{
                backgroundImage:
                  "linear-gradient(90deg, transparent 49%, var(--color-line) 49%, var(--color-line) 51%, transparent 51%), linear-gradient(transparent 49%, var(--color-line) 49%, var(--color-line) 51%, transparent 51%)",
                backgroundSize: "64px 64px",
              }}
            />
            <div className="relative max-w-sm rounded-3xl border border-line bg-paper/95 p-7 shadow-card">
              <MapPin aria-hidden="true" className="mx-auto h-8 w-8 text-ember" />
              <h3 className="mt-4 font-display text-2xl">Find us in Okposi.</h3>
              <p className="mt-3 text-sm leading-7 text-muted">
                We are at {business.locationDisplay}. Open directions in your maps app if you are planning a visit.
              </p>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-cocoa px-5 text-sm font-semibold text-cream hover:bg-cocoa/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember"
              >
                Open in Google Maps
              </a>
            </div>
          </div>
          <section aria-labelledby="hours-heading" className="rounded-3xl border border-line bg-paper p-6 sm:p-8">
            <Clock3 aria-hidden="true" className="h-6 w-6 text-ember" />
            <h2 id="hours-heading" className="mt-4 font-display text-3xl">
              Opening hours
            </h2>
            <p className="mt-3 text-sm leading-6 text-ember">
              {confirmedHours || business.hoursNote || "Hours to be confirmed"}
            </p>
            {confirmedHours ? (
              <p className="mt-5 text-sm leading-7 text-muted">{confirmedHours}</p>
            ) : (
              <dl className="mt-5 divide-y divide-line">
                {business.openingHours.map((entry) => (
                  <div key={entry.days} className="flex flex-wrap justify-between gap-x-5 gap-y-1 py-4 text-sm">
                    <dt className="font-semibold">{entry.days}</dt>
                    <dd className="text-muted">{entry.hours}</dd>
                  </div>
                ))}
              </dl>
            )}
            <p className="mt-4 text-xs leading-6 text-muted">
              {confirmedHours
                ? "Please call or message if you need to confirm a visit."
                : "Hours may vary on public holidays—please call ahead."}{" "}
              {business.socialNote}
            </p>
          </section>
        </div>
      </section>
      <section aria-labelledby="contact-enquiry-heading" className="border-t border-line bg-shell/40 py-12 lg:py-16">
        <div className="container-page grid items-start gap-9 lg:grid-cols-[0.72fr_1.5fr] lg:gap-14">
          <div className="space-y-8">
            <div>
              <p className="eyebrow text-ember">Send an enquiry</p>
              <h2 id="contact-enquiry-heading" className="mt-4 font-display text-4xl leading-tight">
                A question, a cake,
                <br />a gathering?
              </h2>
              <p className="mt-5 text-sm leading-7 text-muted">
                Use the form for custom cakes, bulk bread, catering, dining questions, events or a general enquiry. You
                can also call or email us using the contact details here.
              </p>
            </div>
            <ContactLocationAside />
          </div>
          <EnquirySection />
        </div>
      </section>
    </>
  );
}