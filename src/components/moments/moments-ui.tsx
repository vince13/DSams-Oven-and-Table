import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Camera,
  Image as ImageIcon,
  MapPin,
  Sparkles,
} from "lucide-react";
import type { AppDeploymentPlacement } from "@/services/bomi/deployments";
import type {
  MomentsEventDetail,
  MomentsEventSummary,
  MomentsEventsResult,
} from "@/services/bomi/moments";
import {
  placementDescription,
  placementHeading,
  safePlacementPath,
} from "@/lib/moments-placement";
import { MomentsUploadPanel } from "./moments-upload-panel";

function eventDateLabel(event: Pick<MomentsEventSummary, "eventDate" | "startTime" | "endTime">): string {
  const date = new Date(`${event.eventDate}T12:00:00Z`);
  const formatted = Number.isNaN(date.getTime())
    ? event.eventDate
    : new Intl.DateTimeFormat("en-NG", {
        weekday: "short",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(date);
  const time = (value: string | null) => {
    if (!value) return "";
    const [hoursRaw, minutes] = value.split(":");
    const hours = Number(hoursRaw);
    if (!Number.isInteger(hours)) return "";
    const suffix = hours >= 12 ? "pm" : "am";
    const display = hours % 12 || 12;
    return `${display}:${minutes}${suffix}`;
  };
  const start = time(event.startTime);
  const end = time(event.endTime);
  if (start && end) return `${formatted} · ${start} – ${end}`;
  if (start) return `${formatted} · ${start}`;
  return formatted;
}

function mediaUrl(slug: string, reference: string, derivative: "original" | "thumbnail"): string {
  return `/api/apps/moments/events/${encodeURIComponent(slug)}/media/${encodeURIComponent(reference)}?derivative=${derivative}`;
}

function MomentsEventCard({
  event,
  basePath,
  priority = false,
}: {
  event: MomentsEventSummary;
  basePath: string | null;
  priority?: boolean;
}) {
  const hasCover = event.coverReference !== null;
  const inner = (
    <article className="flex h-full flex-col overflow-hidden rounded-[1.35rem] border border-line bg-paper shadow-soft transition-shadow group-hover:shadow-card">
      <div className="relative aspect-[16/10] overflow-hidden bg-shell">
        {hasCover && event.coverReference ? (
          <Image
            src={mediaUrl(event.slug, event.coverReference, "thumbnail")}
            alt={`Approved gallery preview for ${event.name}`}
            fill
            unoptimized
            priority={priority}
            sizes="(max-width: 768px) 92vw, (max-width: 1200px) 44vw, 30vw"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-shell via-cream to-honey/30 text-ember">
            <Sparkles aria-hidden className="h-8 w-8" />
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-paper/95 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-cocoa shadow-sm">
          {event.categoryLabel}
        </span>
        {event.uploadAvailable ? (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-ember px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-white">
            <Camera aria-hidden className="h-3 w-3" />
            Uploads open
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-2xl leading-tight text-cocoa transition-colors group-hover:text-ember">
          {event.name}
        </h3>
        <p className="mt-1 text-xs font-semibold uppercase tracking-[0.1em] text-ember">
          {event.celebrantOrOrganizer}
        </p>
        <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-muted">
          <CalendarDays aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ember" />
          {eventDateLabel(event)}
        </p>
        {event.description ? (
          <p className="mt-3 line-clamp-2 text-sm leading-6 text-muted">{event.description}</p>
        ) : null}
        <div className="mt-auto flex items-center justify-between gap-3 pt-5 text-xs font-semibold text-cocoa">
          <span className="inline-flex items-center gap-1.5 text-muted">
            <ImageIcon aria-hidden className="h-3.5 w-3.5" />
            {event.approvedMediaCount} approved{" "}
            {event.approvedMediaCount === 1 ? "photo" : "photos"}
          </span>
          {basePath ? (
            <span className="inline-flex items-center gap-1 text-ember">
              View event
              <ArrowRight
                aria-hidden
                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
              />
            </span>
          ) : null}
        </div>
      </div>
    </article>
  );

  if (!basePath) {
    return <div className="group h-full">{inner}</div>;
  }
  return (
    <Link
      href={`${basePath}/${event.slug}`}
      className="group block h-full rounded-[1.35rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember"
    >
      {inner}
    </Link>
  );
}

function MomentsEventsGrid({
  events,
  basePath,
}: {
  events: MomentsEventSummary[];
  basePath: string | null;
}) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((event, index) => (
        <MomentsEventCard
          key={event.slug}
          event={event}
          basePath={basePath}
          priority={index === 0}
        />
      ))}
    </div>
  );
}

function MomentsEmptyNotice({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-paper p-8 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-shell text-ember">
        <Sparkles aria-hidden className="h-5 w-5" />
      </div>
      <p className="mt-4 font-display text-2xl text-cocoa">Nothing to show just yet</p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">{message}</p>
    </div>
  );
}

export function MomentsRouteSkeleton() {
  return (
    <div className="bg-cream" aria-live="polite" aria-label="Loading events">
      <div className="container-page py-16 sm:py-20">
        <div className="h-3 w-28 animate-pulse rounded-full bg-line" />
        <div className="mt-5 h-12 w-full max-w-xl animate-pulse rounded-2xl bg-line/70" />
        <div className="mt-4 h-4 w-full max-w-lg animate-pulse rounded-full bg-line/60" />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="overflow-hidden rounded-[1.35rem] border border-line bg-paper">
              <div className="aspect-[16/10] animate-pulse bg-line/60" />
              <div className="space-y-3 p-5">
                <div className="h-6 w-3/4 animate-pulse rounded-full bg-line/70" />
                <div className="h-3 w-1/2 animate-pulse rounded-full bg-line/60" />
                <div className="h-3 w-full animate-pulse rounded-full bg-line/50" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function MomentsUnavailableNotice({ message }: { message?: string }) {
  return (
    <div className="rounded-2xl border border-line bg-paper p-8 text-center">
      <p className="eyebrow text-ember">Please check back</p>
      <p className="mt-3 font-display text-2xl text-cocoa">Moments are temporarily unavailable</p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
        {message ?? "We could not load the event gallery right now. Your order and checkout are not affected."}
      </p>
      <Link
        href="/"
        className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full border border-cocoa/20 px-5 text-sm font-semibold text-cocoa transition-colors hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
      >
        Return home
      </Link>
    </div>
  );
}

function momentsResultMessage(result: MomentsEventsResult): string {
  if (result.status === "invalid_response") {
    return "The event list could not be verified safely. Please try again later.";
  }
  return "We could not load the events right now. Please try again shortly.";
}

export function MomentsDiscoveryPage({
  placement,
  result,
  basePath,
}: {
  placement: AppDeploymentPlacement;
  result: MomentsEventsResult;
  basePath: string;
}) {
  const title = placementHeading(placement, "Events & celebrations");
  const description =
    placementDescription(placement) ||
    "Gatherings hosted with D Sams Oven & Table. Browse published events and explore their approved photo galleries.";
  return (
    <div data-bomi-placement={placement.placementId} data-bomi-app={placement.app.appKey}>
      <section className="relative overflow-hidden bg-cream">
        <div
          aria-hidden
          className="absolute -right-24 top-12 h-72 w-72 rounded-full border border-honey/25"
        />
        <div className="container-page relative py-12 sm:py-16 lg:py-20">
          <p className="eyebrow flex items-center gap-2.5 text-ember">
            <span aria-hidden className="h-px w-7 bg-ember" />
            Moments · Made with D Sams
          </p>
          <h1 className="display-title mt-4 max-w-3xl text-balance text-4xl text-cocoa sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
            {description}
          </p>
        </div>
      </section>
      <section className="container-page py-12 sm:py-16">
        {result.status === "ready" ? (
          result.events.length > 0 ? (
            <MomentsEventsGrid events={result.events} basePath={basePath} />
          ) : (
            <MomentsEmptyNotice message="No published events are on display right now. Please check back after the next celebration is shared." />
          )
        ) : (
          <MomentsUnavailableNotice message={momentsResultMessage(result)} />
        )}
      </section>
    </div>
  );
}

function limitedEvents(result: MomentsEventsResult, placement: AppDeploymentPlacement): MomentsEventSummary[] {
  if (result.status !== "ready") return [];
  const configured = placement.publicConfig.limit;
  const limit =
    typeof configured === "number" && Number.isInteger(configured) && configured >= 1 && configured <= 12
      ? configured
      : 3;
  return result.events.slice(0, limit);
}

export function MomentsPlacementSection({
  placement,
  result,
  basePath,
  variant,
}: {
  placement: AppDeploymentPlacement;
  result: MomentsEventsResult;
  basePath: string | null;
  variant: "page_section" | "embedded_component" | "contextual_action";
}) {
  if (variant === "contextual_action") {
    const label = placementHeading(placement, "Explore events");
    const configuredHref = safePlacementPath(placement.publicConfig.href);
    const href = configuredHref ?? basePath;
    if (!href) return null;
    return (
      <section
        data-bomi-placement={placement.placementId}
        data-bomi-app={placement.app.appKey}
        className="container-page py-5"
      >
        <Link
          href={href}
          className="inline-flex min-h-12 items-center gap-2 rounded-full bg-ember px-6 text-sm font-semibold text-white transition-colors hover:bg-ember-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
        >
          {label}
          <ArrowRight aria-hidden className="h-4 w-4" />
        </Link>
      </section>
    );
  }

  const heading = placementHeading(placement, variant === "page_section" ? "Moments" : "From our moments");
  const description = placementDescription(placement);
  const events = limitedEvents(result, placement);
  const content =
    result.status === "ready" ? (
      events.length > 0 ? (
        <MomentsEventsGrid events={events} basePath={basePath} />
      ) : (
        <MomentsEmptyNotice message="No published events are on display right now." />
      )
    ) : (
      <MomentsUnavailableNotice message={momentsResultMessage(result)} />
    );

  if (variant === "page_section") {
    return (
      <section
        data-bomi-placement={placement.placementId}
        data-bomi-app={placement.app.appKey}
        className="border-y border-line bg-paper py-14 sm:py-16 lg:py-20"
      >
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-ember">Moments at D Sams</p>
              <h2 className="mt-2 font-display text-3xl text-cocoa sm:text-4xl">{heading}</h2>
              {description ? (
                <p className="mt-3 max-w-2xl text-sm leading-7 text-muted sm:text-base">{description}</p>
              ) : null}
            </div>
            {basePath ? (
              <Link
                href={basePath}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-cocoa/20 px-5 text-sm font-semibold text-cocoa transition-colors hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
              >
                See all events
                <ArrowRight aria-hidden className="h-4 w-4" />
              </Link>
            ) : null}
          </div>
          <div className="mt-8">{content}</div>
        </div>
      </section>
    );
  }

  return (
    <section
      data-bomi-placement={placement.placementId}
      data-bomi-app={placement.app.appKey}
      className="container-page py-10 sm:py-12"
    >
      <div className="rounded-[1.5rem] border border-line bg-shell/50 p-5 sm:p-7">
        <p className="eyebrow text-ember">Guest galleries</p>
        <h2 className="mt-2 font-display text-3xl text-cocoa">{heading}</h2>
        {description ? (
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">{description}</p>
        ) : null}
        <div className="mt-6">{content}</div>
      </div>
    </section>
  );
}

export function MomentsEventDetailView({
  placement,
  basePath,
  detail,
}: {
  placement: AppDeploymentPlacement;
  basePath: string;
  detail: MomentsEventDetail;
}) {
  const { event, media } = detail;
  return (
    <div data-bomi-placement={placement.placementId} data-bomi-app={placement.app.appKey}>
      <section className="bg-cream py-10 sm:py-14">
        <div className="container-page">
          <Link
            href={basePath}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-ember underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
          >
            <ArrowLeft aria-hidden className="h-3.5 w-3.5" />
            All events
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-honey/30 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-cocoa">
              {event.categoryLabel}
            </span>
            {event.uploadAvailable ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-ember/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-ember">
                <Camera aria-hidden className="h-3 w-3" />
                Guest uploads open
              </span>
            ) : null}
          </div>
          <h1 className="display-title mt-4 max-w-4xl text-balance text-4xl text-cocoa sm:text-5xl lg:text-6xl">
            {event.name}
          </h1>
          <div className="mt-5 grid gap-3 text-sm text-muted sm:grid-cols-2 lg:max-w-2xl">
            <p className="flex items-center gap-2">
              <Sparkles aria-hidden className="h-4 w-4 shrink-0 text-ember" />
              <span>
                <span className="font-semibold text-cocoa">Celebrating with</span>{" "}
                {event.celebrantOrOrganizer}
              </span>
            </p>
            <p className="flex items-center gap-2">
              <CalendarDays aria-hidden className="h-4 w-4 shrink-0 text-ember" />
              <span>{eventDateLabel(event)}</span>
            </p>
            <p className="flex items-center gap-2">
              <MapPin aria-hidden className="h-4 w-4 shrink-0 text-ember" />
              <span>D Sams Oven &amp; Table · Okposi</span>
            </p>
          </div>
          {event.description ? (
            <p className="mt-6 max-w-3xl text-base leading-7 text-cocoa/80 sm:text-lg sm:leading-8">
              {event.description}
            </p>
          ) : null}
        </div>
      </section>

      <section className="container-page py-10 sm:py-12">
        <MomentsUploadPanel
          slug={event.slug}
          eventName={event.name}
          uploadAvailable={event.uploadAvailable}
        />
      </section>

      <section className="container-page pb-16 sm:pb-20">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow text-ember">Approved gallery</p>
            <h2 className="mt-2 font-display text-3xl text-cocoa sm:text-4xl">
              Moments from {event.name}
            </h2>
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            {event.approvedMediaCount} approved{" "}
            {event.approvedMediaCount === 1 ? "photo" : "photos"}
          </p>
        </div>

        {media.length > 0 ? (
          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {media.map((item, index) => (
              <a
                key={item.reference}
                href={mediaUrl(event.slug, item.reference, "original")}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-square overflow-hidden rounded-2xl border border-line bg-shell focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember"
                aria-label={`Open approved photo ${index + 1} from ${event.name}`}
              >
                <Image
                  src={mediaUrl(
                    event.slug,
                    item.reference,
                    item.hasThumbnail ? "thumbnail" : "original",
                  )}
                  alt={`Approved guest photo ${index + 1} from ${event.name}`}
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 23vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </a>
            ))}
          </div>
        ) : (
          <div className="mt-7 rounded-2xl border border-dashed border-line bg-paper p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-shell text-ember">
              <ImageIcon aria-hidden className="h-5 w-5" />
            </div>
            <p className="mt-4 font-display text-2xl text-cocoa">The gallery is waiting</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
              Approved guest photos will appear here. Every photo is reviewed before it is shown
              publicly.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

export function MomentsEventUnavailableView({
  placement,
  basePath,
}: {
  placement: AppDeploymentPlacement;
  basePath: string;
}) {
  return (
    <div data-bomi-placement={placement.placementId} data-bomi-app={placement.app.appKey}>
      <section className="container-page py-16 sm:py-24">
        <MomentsUnavailableNotice />
        <div className="mt-5 text-center">
          <Link
            href={basePath}
            className="text-sm font-semibold text-ember underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
          >
            Back to all events
          </Link>
        </div>
      </section>
    </div>
  );
}
