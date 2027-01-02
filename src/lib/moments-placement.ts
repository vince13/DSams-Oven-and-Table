import { isApprovedAppPlacement } from "./app-placement-contract";
import type { AppDeployment, AppDeploymentPlacement } from "@/services/bomi/deployments";

export const MOMENTS_APP_KEY = "bomi.moments";
export const MOMENTS_SURFACE_TYPES = [
  "dedicated_page",
  "page_section",
  "embedded_component",
  "contextual_action",
] as const;

export const MOMENTS_EVENT_SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{1,80}$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Safe same-site path from placement public configuration. */
export function safePlacementPath(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return null;
  if (trimmed.includes("..") || trimmed.includes("\\") || /\s/.test(trimmed)) return null;
  if (trimmed.length > 120) return null;
  const normalized = trimmed.length > 1 ? trimmed.replace(/\/+$/, "") : trimmed;
  if (!/^\/[a-z0-9/_-]*$/i.test(normalized)) return null;
  return normalized;
}

function approvedMomentsPlacements(deployment: AppDeployment | null): AppDeploymentPlacement[] {
  if (!deployment) return [];
  return deployment.placements.filter(
    (placement) =>
      placement.app.appKey === MOMENTS_APP_KEY &&
      isApprovedAppPlacement(
        placement.app.appKey,
        placement.placementType,
        placement.app.contractVersion,
      ),
  );
}

export function publishedMomentsPlacements(
  deployment: AppDeployment | null,
  placementType: (typeof MOMENTS_SURFACE_TYPES)[number],
): AppDeploymentPlacement[] {
  return approvedMomentsPlacements(deployment).filter(
    (placement) => placement.placementType === placementType,
  );
}

/** True only when BOMI returned at least one published, approved Moments content placement. */
export function hasPublishedMomentsSurface(deployment: AppDeployment | null): boolean {
  return approvedMomentsPlacements(deployment).some((placement) =>
    (MOMENTS_SURFACE_TYPES as readonly string[]).includes(placement.placementType),
  );
}

export interface MomentsDedicatedPlacement {
  placement: AppDeploymentPlacement;
  basePath: string;
}

export function approvedDedicatedMomentsPlacements(
  deployment: AppDeployment | null,
): MomentsDedicatedPlacement[] {
  const seen = new Set<string>();
  const result: MomentsDedicatedPlacement[] = [];
  for (const placement of publishedMomentsPlacements(deployment, "dedicated_page")) {
    const basePath = safePlacementPath(placement.publicConfig.path);
    if (!basePath || seen.has(basePath)) continue;
    seen.add(basePath);
    result.push({ placement, basePath });
  }
  return result;
}

export function defaultMomentsBasePath(deployment: AppDeployment | null): string | null {
  return approvedDedicatedMomentsPlacements(deployment)[0]?.basePath ?? null;
}

export type ResolvedMomentsRoute =
  | { kind: "discovery"; placement: AppDeploymentPlacement; basePath: string }
  | { kind: "event"; placement: AppDeploymentPlacement; basePath: string; slug: string };

/** Resolves a public site path to a published dedicated-page placement or its event detail route. */
export function resolveMomentsDedicatedRoute(
  deployment: AppDeployment | null,
  pathname: string,
): ResolvedMomentsRoute | null {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  for (const { placement, basePath } of approvedDedicatedMomentsPlacements(deployment)) {
    if (normalized === basePath) {
      return { kind: "discovery", placement, basePath };
    }
    if (basePath === "/") {
      const slug = normalized.slice(1);
      if (slug.includes("/") === false && MOMENTS_EVENT_SLUG_PATTERN.test(slug)) {
        return { kind: "event", placement, basePath, slug };
      }
      continue;
    }
    if (normalized.startsWith(`${basePath}/`)) {
      const remainder = normalized.slice(basePath.length + 1);
      if (!remainder.includes("/") && MOMENTS_EVENT_SLUG_PATTERN.test(remainder)) {
        return { kind: "event", placement, basePath, slug: remainder };
      }
    }
  }
  return null;
}

export function placementHeading(placement: AppDeploymentPlacement, fallback: string): string {
  return isRecord(placement.publicConfig) && typeof placement.publicConfig.title === "string"
    ? placement.publicConfig.title.trim().slice(0, 120) || fallback
    : isRecord(placement.publicConfig) && typeof placement.publicConfig.heading === "string"
      ? placement.publicConfig.heading.trim().slice(0, 120) || fallback
      : fallback;
}

export function placementDescription(placement: AppDeploymentPlacement): string {
  return isRecord(placement.publicConfig) && typeof placement.publicConfig.description === "string"
    ? placement.publicConfig.description.trim().slice(0, 400)
    : "";
}
