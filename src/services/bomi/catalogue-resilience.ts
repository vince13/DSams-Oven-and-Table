import { readBomiStorefrontConfig } from "./config";
import { BomiStorefrontError, requestBomiStorefront } from "./client";
import { mapBomiCatalogue, type MappedCatalogue } from "./map-catalogue";
import type { BomiCatalogue } from "./types";
import { CatalogueUnavailableError } from "./catalogue";

export type CatalogueBrowseMode = "healthy" | "degraded";

export type CatalogueFailureCategory =
  | "not_configured"
  | "timeout"
  | "upstream_5xx"
  | "upstream_4xx"
  | "network"
  | "unknown";

interface CacheEntry {
  storefrontKey: string;
  mapped: MappedCatalogue;
  refreshedAt: number;
}

let catalogueCache: CacheEntry | null = null;

export function resetCatalogueResilienceCache() {
  catalogueCache = null;
}

function currentStorefrontKey(): string | null {
  return readBomiStorefrontConfig()?.keyPrefix ?? null;
}

function classifyFailure(error: unknown): CatalogueFailureCategory {
  if (error instanceof BomiStorefrontError) {
    if (error.status === 408 || error.code === "timeout") return "timeout";
    if (error.status >= 500) return "upstream_5xx";
    if (error.status >= 400) return "upstream_4xx";
  }
  if (error instanceof Error && error.name === "TimeoutError") return "timeout";
  if (error instanceof TypeError) return "network";
  return "unknown";
}

async function sleep(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function pullRawCatalogue(): Promise<BomiCatalogue["products"]> {
  const products: BomiCatalogue["products"] = [];
  for (let offset = 0; offset < 10_000; offset += 100) {
    const page = await requestBomiStorefront<BomiCatalogue>(
      `/api/v1/storefront/catalogue?limit=100&offset=${offset}`,
      { timeoutMs: 20_000 },
    );
    products.push(...page.products);
    if (page.products.length < 100) break;
  }
  return products;
}

async function fetchLiveMappedOnce(): Promise<MappedCatalogue> {
  return mapBomiCatalogue({ products: await pullRawCatalogue() });
}

/** Live BOMI catalogue only. Updates the in-process browse cache on success. */
export async function fetchLiveMappedCatalogue(): Promise<{
  mapped: MappedCatalogue;
  refreshedAt: number;
  latencyMs: number;
}> {
  const storefrontKey = currentStorefrontKey();
  if (!storefrontKey) {
    throw new CatalogueUnavailableError("This website is not connected to BOMI yet.");
  }
  const started = Date.now();
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const mapped = await fetchLiveMappedOnce();
      const refreshedAt = Date.now();
      catalogueCache = { storefrontKey, mapped, refreshedAt };
      return { mapped, refreshedAt, latencyMs: refreshedAt - started };
    } catch (error) {
      lastError = error;
      if (attempt === 0 && classifyFailure(error) !== "upstream_4xx") {
        await sleep(400);
        continue;
      }
      break;
    }
  }
  const category = classifyFailure(lastError);
  console.error("[dsams.catalogue] live_fetch_failed", {
    category,
    latencyMs: Date.now() - started,
  });
  if (lastError instanceof CatalogueUnavailableError) throw lastError;
  if (lastError instanceof BomiStorefrontError) {
    throw new CatalogueUnavailableError(
      lastError.status === 404
        ? "This storefront catalogue is not available."
        : "The catalogue is temporarily unavailable. Please try again shortly.",
    );
  }
  throw new CatalogueUnavailableError();
}

/** Browse-safe catalogue: live when possible, otherwise last good snapshot for this storefront key. */
export async function loadBrowsableMappedCatalogue(): Promise<{
  mode: CatalogueBrowseMode;
  mapped: MappedCatalogue;
  refreshedAt: number | null;
  failureCategory?: CatalogueFailureCategory;
}> {
  try {
    const live = await fetchLiveMappedCatalogue();
    return { mode: "healthy", mapped: live.mapped, refreshedAt: live.refreshedAt };
  } catch (error) {
    const storefrontKey = currentStorefrontKey();
    const cached =
      storefrontKey && catalogueCache?.storefrontKey === storefrontKey ? catalogueCache : null;
    if (cached) {
      return {
        mode: "degraded",
        mapped: cached.mapped,
        refreshedAt: cached.refreshedAt,
        failureCategory: classifyFailure(error),
      };
    }
    throw error;
  }
}

export function readCatalogueCacheMeta(): {
  hasCache: boolean;
  refreshedAt: number | null;
  storefrontKey: string | null;
} {
  const storefrontKey = currentStorefrontKey();
  if (!storefrontKey || catalogueCache?.storefrontKey !== storefrontKey) {
    return { hasCache: false, refreshedAt: null, storefrontKey };
  }
  return {
    hasCache: true,
    refreshedAt: catalogueCache.refreshedAt,
    storefrontKey,
  };
}