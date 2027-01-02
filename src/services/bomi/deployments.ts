import { bomiStorefrontConfigured } from "./config";
import { requestBomiStorefront } from "./client";

export const APP_PLACEMENT_TYPES = [
  "dedicated_page",
  "page_section",
  "navigation_item",
  "embedded_component",
  "contextual_action",
] as const;

export type AppPlacementType = (typeof APP_PLACEMENT_TYPES)[number];

export interface AppDeploymentPlacement {
  placementId: string;
  placementType: AppPlacementType;
  name: string;
  placementVersion: number;
  publicConfig: Record<string, unknown>;
  app: {
    appKey: string;
    name: string;
    version: string;
    iconAsset: string | null;
    contractVersion: string;
  };
}

export interface AppDeployment {
  contractVersion: "v1";
  generatedAt: string;
  channel: {
    id: string;
    channelType: string;
    adapterCode: string;
    name: string;
    storefrontId: string;
    slug: string;
  };
  placements: AppDeploymentPlacement[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function nonEmptyString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : null;
}

function normalizePlacement(value: unknown): AppDeploymentPlacement | null {
  if (!isRecord(value)) return null;
  const placementId = nonEmptyString(value.placementId);
  const placementType = nonEmptyString(value.placementType);
  const name = nonEmptyString(value.name);
  const placementVersion = value.placementVersion;
  const app = isRecord(value.app) ? value.app : null;
  if (
    !placementId ||
    !placementType ||
    !(APP_PLACEMENT_TYPES as readonly string[]).includes(placementType) ||
    !name ||
    typeof placementVersion !== "number" ||
    !Number.isInteger(placementVersion) ||
    placementVersion < 1 ||
    !isRecord(value.publicConfig) ||
    !app
  ) {
    return null;
  }
  const appKey = nonEmptyString(app.appKey);
  const appName = nonEmptyString(app.name);
  const appVersion = nonEmptyString(app.version);
  const contractVersion = nonEmptyString(app.contractVersion);
  if (!appKey || !appName || !appVersion || !contractVersion) return null;
  return {
    placementId,
    placementType: placementType as AppPlacementType,
    name,
    placementVersion,
    publicConfig: { ...value.publicConfig },
    app: {
      appKey,
      name: appName,
      version: appVersion,
      iconAsset: typeof app.iconAsset === "string" ? app.iconAsset : null,
      contractVersion,
    },
  };
}

/** Strictly normalizes the signed BOMI deployment contract. Malformed placements are ignored. */
export function normalizeAppDeployment(value: unknown): AppDeployment | null {
  if (!isRecord(value)) return null;
  if (value.contractVersion !== "v1") return null;
  if (!isRecord(value.channel)) return null;
  const channelId = nonEmptyString(value.channel.id);
  const channelType = nonEmptyString(value.channel.channelType);
  const adapterCode = nonEmptyString(value.channel.adapterCode);
  const name = nonEmptyString(value.channel.name);
  const storefrontId = nonEmptyString(value.channel.storefrontId);
  const slug = nonEmptyString(value.channel.slug);
  if (!channelId || !channelType || !adapterCode || !name || !storefrontId || !slug) {
    return null;
  }
  if (!Array.isArray(value.placements)) return null;
  const placements = value.placements
    .slice(0, 100)
    .map(normalizePlacement)
    .filter((placement): placement is AppDeploymentPlacement => placement !== null);
  return {
    contractVersion: "v1",
    generatedAt: nonEmptyString(value.generatedAt) ?? "",
    channel: {
      id: channelId,
      channelType,
      adapterCode,
      name,
      storefrontId,
      slug,
    },
    placements,
  };
}

/**
 * Server-only BFF read of published BOMI application placements.
 * Unconfigured or unavailable upstream fails closed with no placements.
 */
export async function loadAppDeployments(): Promise<AppDeployment | null> {
  if (!bomiStorefrontConfigured()) return null;
  try {
    const payload = await requestBomiStorefront<unknown>("/api/v1/storefront/apps/deployments", {
      timeoutMs: 8_000,
    });
    return normalizeAppDeployment(payload);
  } catch {
    return null;
  }
}
