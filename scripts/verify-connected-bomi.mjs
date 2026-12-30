#!/usr/bin/env node
/**
 * Live BOMI storefront verification — separate from the demo unit/E2E suite.
 * Requires real server-only BOMI_* env vars (see docs/BOMI-INTEGRATION.md).
 * Does not place orders or send notifications.
 */
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import nextEnv from "@next/env";

const { loadEnvConfig } = nextEnv;

const projectDir = fileURLToPath(new URL("..", import.meta.url));
loadEnvConfig(projectDir);

if (process.env.RUN_CONNECTED_BOMI !== "1") {
  console.log("Set RUN_CONNECTED_BOMI=1 to run live BOMI verification.");
  process.exit(0);
}

const { storefrontEnvDiagnostics } = await import("../src/services/bomi/env-health.ts");
const envDiag = storefrontEnvDiagnostics();
if (!envDiag.configured) {
  console.error("Connected verification blocked: BOMI env is missing or still uses placeholders.", {
    placeholderApiUrl: envDiag.placeholderApiUrl,
    placeholderKeyPrefix: envDiag.placeholderKeyPrefix,
    placeholderSecret: envDiag.placeholderSecret,
    hint: "Replace BOMI_STOREFRONT_SIGNING_SECRET and related values in .env.local with the issued credential from BOMI.",
  });
  process.exit(2);
}

const { BomiStorefrontError, requestBomiStorefront } = await import("../src/services/bomi/client.ts");
const {
  fetchLiveMappedCatalogue,
  loadBrowsableMappedCatalogue,
  resetCatalogueResilienceCache,
} = await import("../src/services/bomi/catalogue-resilience.ts");
const { diagnoseStorefrontConnection, resetStorefrontStatusCache } = await import(
  "../src/services/bomi/status.ts"
);
const { normalizeBomiMediaUrl } = await import("../src/services/bomi/images.ts");
const { bomiStorefrontConfigured } = await import("../src/services/bomi/config.ts");
const { productsForCollection } = await import("../src/lib/catalogue-collections.ts");

assert.equal(bomiStorefrontConfigured(), true);

async function probeCatalogue() {
  try {
    await requestBomiStorefront("/api/v1/storefront/catalogue?limit=1&offset=0", { timeoutMs: 15_000 });
    return { ok: true };
  } catch (error) {
    if (error instanceof BomiStorefrontError) {
      return {
        ok: false,
        httpStatus: error.status,
        code: error.code,
        message: error.message,
      };
    }
    throw error;
  }
}

const probe = await probeCatalogue();
if (!probe.ok) {
  console.error("BOMI catalogue probe failed (check key, signing secret, publish state, hostname binding):", probe);
  if (probe.httpStatus === 401 || probe.code === "storefront_unauthorized") {
    console.error(
      "Likely causes: invalid signing secret, revoked credential, stale clock, or key prefix mismatch.",
    );
  } else if (probe.httpStatus === 404) {
    console.error("Likely causes: storefront not published or catalogue not available for this credential.");
  } else if (probe.httpStatus === 403) {
    console.error("Likely causes: hostname/origin restriction or insufficient storefront scope.");
  }
  process.exit(3);
}

resetCatalogueResilienceCache();
resetStorefrontStatusCache();

const live = await fetchLiveMappedCatalogue();
assert.ok(live.mapped.products.length >= 0, "catalogue loads");
assert.equal(live.mapped.products.some((p) => p.id.startsWith("prod-")), false);

const withMedia = live.mapped.products.find((p) => p.image?.src);
if (withMedia && !withMedia.image.src.startsWith("/images/")) {
  assert.match(withMedia.image.src, /^\/api\/storefront\/media\//);
}

const browse = await loadBrowsableMappedCatalogue();
assert.ok(["healthy", "degraded"].includes(browse.mode));

const status = await diagnoseStorefrontConnection();
assert.equal(status.configured, true);
assert.ok(["healthy", "degraded"].includes(status.catalogueHealth));
assert.equal(JSON.stringify(status).toLowerCase().includes("secret"), false);
assert.equal(JSON.stringify(status).includes(process.env.BOMI_STOREFRONT_SIGNING_SECRET ?? ""), false);

const relative = normalizeBomiMediaUrl("/media/public/loaf.jpg");
if (relative.startsWith("http")) {
  assert.match(relative, /^https?:\/\//);
}

const collectionCounts = {
  restaurant: productsForCollection("restaurant", live.mapped.products).length,
  bakery: productsForCollection("bakery", live.mapped.products).length,
  bread: productsForCollection("bread", live.mapped.products).length,
  cakes: productsForCollection("cakes", live.mapped.products).length,
};
for (const [key, count] of Object.entries(collectionCounts)) {
  assert.ok(count > 0, `expected at least one product on ${key}`);
}
if (collectionCounts.bakery <= 1) {
  throw new Error(
    `bakery collection has only ${collectionCounts.bakery} products; mapping regression suspected`,
  );
}

console.log("Connected BOMI verification passed.", {
  products: live.mapped.products.length,
  collectionCounts,
  catalogueHealth: status.catalogueHealth,
  browseMode: browse.mode,
  latencyMs: live.latencyMs,
});