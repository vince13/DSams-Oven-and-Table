import type { AppPlacementType, AppDeployment } from "../services/bomi/deployments";
import type { SiteNavItem } from "./site-navigation";

/** Finite approved app/placement/contract registry. Unknown contracts never render. */
export const APPROVED_APP_PLACEMENTS: Readonly<
  Record<string, Readonly<Record<string, readonly AppPlacementType[]>>>
> = {
  "bomi.moments": {
    v1: [
      "dedicated_page",
      "page_section",
      "navigation_item",
      "embedded_component",
      "contextual_action",
    ],
  },
};

export function isApprovedAppPlacement(
  appKey: string,
  placementType: AppPlacementType,
  contractVersion: string,
): boolean {
  const contract = APPROVED_APP_PLACEMENTS[appKey];
  if (!contract) return false;
  return contract[contractVersion]?.includes(placementType) ?? false;
}

function safeSitePath(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const path = value.trim();
  if (!path.startsWith("/") || path.startsWith("//")) return null;
  if (path.includes("..") || path.includes("\\") || /\s/.test(path)) return null;
  if (path.length > 120) return null;
  return path;
}

/**
 * Derives header navigation only from explicitly published navigation_item placements
 * for approved app contracts. Unsafe paths, unknown apps and malformed entries are ignored.
 */
export function buildPlacementNavItems(deployment: AppDeployment | null): SiteNavItem[] {
  if (!deployment) return [];
  const seenHrefs = new Set<string>();
  const items: Array<SiteNavItem & { position: number }> = [];
  for (const placement of deployment.placements) {
    if (placement.placementType !== "navigation_item") continue;
    if (!isApprovedAppPlacement(placement.app.appKey, placement.placementType, placement.app.contractVersion)) {
      continue;
    }
    const label =
      typeof placement.publicConfig.label === "string"
        ? placement.publicConfig.label.trim().slice(0, 60)
        : "";
    const href = safeSitePath(placement.publicConfig.href);
    if (!label || !href || seenHrefs.has(href)) continue;
    seenHrefs.add(href);
    const position =
      typeof placement.publicConfig.position === "number" &&
      Number.isFinite(placement.publicConfig.position)
        ? placement.publicConfig.position
        : 100;
    items.push({ href, label, position });
  }
  return items
    .sort((left, right) => left.position - right.position || left.label.localeCompare(right.label))
    .map(({ href, label }) => ({ href, label }));
}

export function approvedPlacementsOfType(
  deployment: AppDeployment | null,
  placementType: AppPlacementType,
): AppDeployment["placements"] {
  if (!deployment) return [];
  return deployment.placements.filter(
    (placement) =>
      placement.placementType === placementType &&
      isApprovedAppPlacement(
        placement.app.appKey,
        placement.placementType,
        placement.app.contractVersion,
      ),
  );
}
