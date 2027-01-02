import type { ReactNode } from "react";
import { isApprovedAppPlacement } from "@/lib/app-placement-contract";
import type { AppDeploymentPlacement } from "@/services/bomi/deployments";
import type { MomentsEventsResult } from "@/services/bomi/moments";
import { MOMENTS_APP_KEY } from "@/lib/moments-placement";
import { MomentsPlacementSection } from "@/components/moments/moments-ui";

export interface MomentsPresentationContext {
  result: MomentsEventsResult;
  basePath: string | null;
}

/**
 * Finite approved component registry. It never evaluates remote code or arbitrary HTML.
 * Navigation items are rendered by the site header from buildPlacementNavItems instead.
 * Dedicated pages are rendered by their published route gate.
 */
export function renderApprovedPlacement(
  placement: AppDeploymentPlacement,
  moments?: MomentsPresentationContext,
): ReactNode {
  if (
    !isApprovedAppPlacement(
      placement.app.appKey,
      placement.placementType,
      placement.app.contractVersion,
    )
  ) {
    return null;
  }
  if (placement.app.appKey !== MOMENTS_APP_KEY) return null;
  if (placement.placementType === "navigation_item" || placement.placementType === "dedicated_page") {
    return null;
  }
  if (!moments) return null;
  if (placement.placementType === "page_section") {
    return (
      <MomentsPlacementSection
        placement={placement}
        result={moments.result}
        basePath={moments.basePath}
        variant="page_section"
      />
    );
  }
  if (placement.placementType === "embedded_component") {
    return (
      <MomentsPlacementSection
        placement={placement}
        result={moments.result}
        basePath={moments.basePath}
        variant="embedded_component"
      />
    );
  }
  if (placement.placementType === "contextual_action") {
    return (
      <MomentsPlacementSection
        placement={placement}
        result={moments.result}
        basePath={moments.basePath}
        variant="contextual_action"
      />
    );
  }
  return null;
}
