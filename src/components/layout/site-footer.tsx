import Link from "next/link";
import { Clock, MapPin, Mail, Phone } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { serverServices } from "@/services/server";
import { bomiStorefrontConfigured } from "@/services/bomi/config";
import { hoursAreConfirmed, loadStorefrontSiteContent } from "@/services/bomi/site-content";

const shopLinks = [
  { href: "/menu", label: "Full Menu" },
  { href: "/restaurant", label: "Restaurant menu" },
  { href: "/bakery", label: "The bakery" },
  { href: "/bread", label: "Bread shop" },
  { href: "/cakes", label: "Cakes & pastries" },
  { href: "/cart", label: "Your cart" },
];

const companyLinks = [
  { href: "/about", label: "Our story" },
  { href: "/contact", label: "Contact & location" },
  { href: "/enquiries", label: "Custom orders & enquiries" },
  { href: "/careers", label: "Careers" },
];

export async function SiteFooter() {
  const business = await serverServices.businessInfo.getBusinessInfo();
  const connected = bomiStorefrontConfigured();
  const siteContent = await loadStorefrontSiteContent();
  const confirmedHours = hoursAreConfirmed(siteContent.openingHoursNote)
    ? siteContent.openingHoursNote
    : "";
  const publishedRoles = await serverServices.careers.listOpenRoles().catch(() => []);
  const hiringOpen = publishedRoles.length > 0;
  const policyLinks = [
    { href: "/privacy", label: siteContent.websitePolicies.privacy ? "Privacy" : "Privacy (draft)" },
    { href: "/terms", label: siteContent.websitePolicies.terms ? "Terms" : "Terms (draft)" },
    { href: "/refunds", label: siteContent.websitePolicies.returns ? "Refunds" : "Refunds (draft)" },
    { href: "/allergens", label: siteContent.websitePolicies.allergens ? "Allergens" : "Allergens (draft)" },
  ];

  return (
    <footer className="bg-cocoa text-white">
      <div className="container-page pb-10 pt-16 sm:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.25fr_2fr]">
          <div>
            <Logo variant="transparent" className="[&_img]:h-auto [&_img]:w-28 sm:[&_img]:w-36" />
            <p className="mt-5 max-w-sm font-display text-3xl leading-tight tracking-tight text-white sm:text-4xl">
              Good food. Warm moments.
            </p>
            <p className="mt-4 max-w-md text-sm leading-7 text-white/60">
              {connected
                ? "Bakery, restaurant and celebration kitchen in Okposi, Ebonyi State."
                : "A demonstration digital experience for a bakery, restaurant and celebration kitchen. Sample content will be replaced with approved business information."}
            </p>
          </div>

          <div className="grid gap-9 sm:grid-cols-3">
            <nav aria-label="Shop links">
              <h2 className="eyebrow text-honey">Shop</h2>
              <ul className="mt-5 space-y-3">
                {shopLinks.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-sm text-white/70 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Company links">
              <h2 className="eyebrow text-honey">D Sams</h2>
              <ul className="mt-5 space-y-3">
                {companyLinks.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-2 text-sm text-white/70 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey"
                    >
                      {item.label}
                      {item.href === "/careers" && hiringOpen && (
                        <span className="rounded-full bg-honey/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-honey">
                          Hiring
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <h2 className="eyebrow text-honey">Visit &amp; enquire</h2>
              <ul className="mt-5 space-y-3.5 text-sm text-white/70">
                <li className="flex gap-2.5">
                  <MapPin aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-honey/80" />
                  {business.locationDisplay}
                </li>
                <li className="flex gap-2.5">
                  <Phone aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-honey/80" />
                  <a href={`tel:${business.phoneDisplay.replace(/\s/g, "").replace(/^0/, "+234")}`} className="hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey">{business.phoneDisplay}</a>
                </li>
                <li className="flex min-w-0 gap-2.5">
                  <Mail aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-honey/80" />
                  <a href={`mailto:${business.emailDisplay}`} className="min-w-0 break-words hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey">{business.emailDisplay}</a>
                </li>
                <li className="flex gap-2.5">
                  <Clock aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-honey/80" />
                  <span>
                    {connected ? (
                      <span className="block">{confirmedHours || "Hours to be confirmed"}</span>
                    ) : (
                      <>
                        {business.openingHours.map((row) => <span key={row.days} className="block">{row.days}: {row.hours}</span>)}
                        <span className="mt-1 block text-xs text-white/60">
                          Sample hours · to be confirmed
                        </span>
                      </>
                    )}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 border-t border-white/10 pt-7">
          <div className="flex flex-col gap-4 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()} D Sams Oven &amp; Table
              {connected ? "." : ". Frontend demonstration."}
            </p>
            <nav aria-label="Policies" className="flex flex-wrap gap-x-5 gap-y-2">
              {policyLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <p>
              {connected
                ? "Payment is not taken on this website. Online ordering opens when the approved catalogue is published."
                : "No orders, payments or enquiries are transmitted from this preview."}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
