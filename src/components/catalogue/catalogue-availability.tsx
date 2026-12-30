import Link from "next/link";
import { AlertTriangle, Info } from "lucide-react";
import type { CatalogueSnapshotAvailability } from "@/services/bomi/safe-catalogue";
import { formatCatalogueRefreshTime } from "@/lib/catalogue-availability";

export function CatalogueAvailabilityNotice({
  availability,
  refreshedAt,
}: {
  availability: CatalogueSnapshotAvailability;
  refreshedAt: string | null;
}) {
  if (availability === "healthy") return null;

  if (availability === "degraded") {
    const when = formatCatalogueRefreshTime(refreshedAt);
    return (
      <aside
        role="status"
        className="container-page py-4"
        data-testid="catalogue-degraded-notice"
      >
        <div className="flex gap-3 rounded-2xl border border-honey/50 bg-honey-light/30 px-4 py-3.5 text-sm leading-6 text-cocoa sm:px-5">
          <Info aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-ember" />
          <p>
            Product information may not be current while we reconnect to our shop system.
            {when ? ` Last refreshed ${when}.` : ""} You can still browse, but prices and
            availability are confirmed only at checkout.
          </p>
        </div>
      </aside>
    );
  }

  return (
    <section
      className="container-page py-8 sm:py-10"
      aria-labelledby="catalogue-unavailable-heading"
      data-testid="catalogue-unavailable-notice"
    >
      <div className="mx-auto max-w-2xl rounded-[1.5rem] border border-line bg-paper px-6 py-8 text-center shadow-card sm:px-10">
        <AlertTriangle aria-hidden className="mx-auto h-8 w-8 text-ember" />
        <h2
          id="catalogue-unavailable-heading"
          className="mt-4 font-display text-2xl tracking-tight text-cocoa sm:text-3xl"
        >
          Our online shop is temporarily unavailable
        </h2>
        <p className="mt-3 text-sm leading-7 text-muted sm:text-base">
          We could not load the current menu and product list. This is usually brief — please try
          again in a few minutes. You can still contact us for orders and enquiries.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/contact"
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-ember px-6 text-sm font-semibold text-white hover:bg-ember-dark"
          >
            Contact us
          </Link>
          <Link
            href="/enquiries"
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-cocoa/20 px-6 text-sm font-semibold text-cocoa hover:bg-shell"
          >
            Send an enquiry
          </Link>
        </div>
      </div>
    </section>
  );
}