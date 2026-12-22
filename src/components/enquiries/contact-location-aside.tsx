import { Clock3, Mail, MapPin, Phone } from "lucide-react";
import { serverServices } from "@/services/server";
import { hoursAreConfirmed, loadStorefrontSiteContent } from "@/services/bomi/site-content";

function mapsSearchUrl(location: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
}

export async function ContactLocationAside() {
  const business = await serverServices.businessInfo.getBusinessInfo();
  const siteContent = await loadStorefrontSiteContent();
  const confirmedHours = hoursAreConfirmed(siteContent.openingHoursNote)
    ? siteContent.openingHoursNote
    : "";

  return (
    <section
      aria-labelledby="enquiry-contact-heading"
      className="rounded-3xl border border-line bg-paper p-6"
    >
      <p className="eyebrow text-ember">Contact &amp; location</p>
      <h2 id="enquiry-contact-heading" className="mt-3 font-display text-2xl">
        How to reach us
      </h2>
      <p className="mt-3 text-sm leading-7 text-muted">
        We are at {business.locationDisplay}. You can also call or email while you complete the form.
      </p>
      <ul className="mt-6 space-y-4 text-sm leading-6 text-muted">
        <li className="flex gap-3">
          <MapPin aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-ember" />
          <span>{business.locationDisplay}</span>
        </li>
        <li className="flex gap-3">
          <Phone aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-ember" />
          <a
            href={`tel:${business.phoneDisplay.replace(/\s/g, "").replace(/^0/, "+234")}`}
            className="font-semibold text-cocoa underline-offset-4 hover:text-ember hover:underline"
          >
            {business.phoneDisplay}
          </a>
        </li>
        <li className="flex gap-3">
          <Mail aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-ember" />
          <a
            href={`mailto:${business.emailDisplay}`}
            className="break-all font-semibold text-cocoa underline-offset-4 hover:text-ember hover:underline"
          >
            {business.emailDisplay}
          </a>
        </li>
        <li className="flex gap-3">
          <Clock3 aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-ember" />
          <span>{confirmedHours || business.hoursNote || "Call us to confirm today’s opening hours."}</span>
        </li>
      </ul>
      <a
        href={mapsSearchUrl(business.locationDisplay)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full border border-cocoa/20 px-5 text-sm font-semibold text-cocoa hover:bg-shell focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember"
      >
        Open directions in Google Maps
      </a>
    </section>
  );
}