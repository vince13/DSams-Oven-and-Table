import Link from "next/link";
import type { ReactNode } from "react";
import { isApprovedAppPlacement } from "@/lib/app-placement-contract";
import type {
  AppDeploymentPlacement,
  AppPlacementType,
} from "@/services/bomi/deployments";

function text(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback;
}

function safeHref(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const href = value.trim();
  if (!href.startsWith("/") || href.startsWith("//") || href.includes("..")) return null;
  return href;
}

function MomentsDedicatedPage({ placement }: { placement: AppDeploymentPlacement }) {
  const title = text(placement.publicConfig.title, "BOMI Moments");
  const description = text(placement.publicConfig.description);
  return (
    <section
      data-bomi-placement={placement.placementId}
      data-bomi-app={placement.app.appKey}
      className="container-page py-16"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ember">
        Powered by BOMI Moments
      </p>
      <h1 className="mt-3 font-display text-4xl text-cocoa sm:text-5xl">{title}</h1>
      {description ? (
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">{description}</p>
      ) : null}
    </section>
  );
}

function MomentsPageSection({ placement }: { placement: AppDeploymentPlacement }) {
  const heading = text(placement.publicConfig.heading, "Moments");
  const description = text(placement.publicConfig.description);
  return (
    <section
      data-bomi-placement={placement.placementId}
      data-bomi-app={placement.app.appKey}
      className="container-page py-12"
    >
      <h2 className="font-display text-3xl text-cocoa">{heading}</h2>
      {description ? <p className="mt-3 max-w-2xl text-sm text-muted">{description}</p> : null}
    </section>
  );
}

function MomentsEmbeddedComponent({ placement }: { placement: AppDeploymentPlacement }) {
  const heading = text(placement.publicConfig.heading);
  const description = text(placement.publicConfig.description);
  return (
    <section
      data-bomi-placement={placement.placementId}
      data-bomi-app={placement.app.appKey}
      className="container-page py-10"
    >
      {heading ? <h2 className="font-display text-2xl text-cocoa">{heading}</h2> : null}
      {description ? <p className="mt-2 text-sm text-muted">{description}</p> : null}
    </section>
  );
}

function MomentsContextualAction({ placement }: { placement: AppDeploymentPlacement }) {
  const label = text(placement.publicConfig.label, "Open moments");
  const href = safeHref(placement.publicConfig.href);
  return (
    <div
      data-bomi-placement={placement.placementId}
      data-bomi-app={placement.app.appKey}
      className="container-page py-4"
    >
      {href ? (
        <Link
          href={href}
          className="inline-flex min-h-11 items-center rounded-full bg-ember px-5 text-sm font-semibold text-white"
        >
          {label}
        </Link>
      ) : (
        <span className="inline-flex min-h-11 items-center rounded-full bg-ember px-5 text-sm font-semibold text-white">
          {label}
        </span>
      )}
    </div>
  );
}

type PlacementRenderer = (props: { placement: AppDeploymentPlacement }) => ReactNode;

const MOMENTS_RENDERERS: Record<Exclude<AppPlacementType, "navigation_item">, PlacementRenderer> = {
  dedicated_page: MomentsDedicatedPage,
  page_section: MomentsPageSection,
  embedded_component: MomentsEmbeddedComponent,
  contextual_action: MomentsContextualAction,
};

/**
 * Finite approved component registry. It never evaluates remote code or arbitrary HTML.
 * Navigation items are rendered by the site header from buildPlacementNavItems instead.
 */
export function renderApprovedPlacement(placement: AppDeploymentPlacement): ReactNode {
  if (
    !isApprovedAppPlacement(
      placement.app.appKey,
      placement.placementType,
      placement.app.contractVersion,
    )
  ) {
    return null;
  }
  if (placement.app.appKey !== "bomi.moments" || placement.placementType === "navigation_item") {
    return null;
  }
  const Renderer = MOMENTS_RENDERERS[placement.placementType];
  if (!Renderer) return null;
  return <Renderer placement={placement} />;
}
