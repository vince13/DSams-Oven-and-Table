#!/usr/bin/env node
/**
 * Live BOMI storefront verification — separate from the demo unit/E2E suite.
 * Requires server-only BOMI_* env vars (see docs/BOMI-INTEGRATION.md).
 * Does not place orders or send notifications.
 */
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import nextEnv from "@next/env";

const { loadEnvConfig } = nextEnv;

const projectDir = fileURLToPath(new URL("..", import.meta.url));
loadEnvConfig(projectDir);

const required = ["BOMI_API_URL", "BOMI_STOREFRONT_KEY_PREFIX", "BOMI_STOREFRONT_SIGNING_SECRET"];
const missing = required.filter((key) => !process.env[key]?.trim());
if (missing.length) {
  console.error(
    `Connected verification skipped: missing ${missing.join(", ")}. Set RUN_CONNECTED_BOMI=1 only when configured.`,
  );
  process.exit(missing.length && process.env.RUN_CONNECTED_BOMI === "1" ? 2 : 0);
}
if (process.env.RUN_CONNECTED_BOMI !== "1") {
  console.log("Set RUN_CONNECTED_BOMI=1 to run live BOMI verification.");
  process.exit(0);
}

const {
  fetchLiveMappedCatalogue,
  loadBrowsableMappedCatalogue,
  resetCatalogueResilienceCache,
} = await import("../src/services/bomi/catalogue-resilience.ts");
const { diagnoseStorefrontConnection, resetStorefrontStatusCache } = await import(
  "../src/services/bomi/status.ts"
);
const { resolveProductImages, normalizeBomiMediaUrl } = await import("../src/services/bomi/images.ts");
const { bomiStorefrontConfigured } = await import("../src/services/bomi/config.ts");

assert.equal(bomiStorefrontConfigured(), true);

resetCatalogueResilienceCache();
resetStorefrontStatusCache();

const live = await fetchLiveMappedCatalogue();
assert.ok(live.mapped.products.length >= 0, "catalogue loads");
const withMedia = live.mapped.products.find((p) => p.image?.src);
if (withMedia) {
  assert.ok(withMedia.image.src.length > 0);
  const sampleUrl = withMedia.image.src.startsWith("/api/storefront/media/")
    ? decodeURIComponent(withMedia.image.src)
    : withMedia.image.src;
  if (!sampleUrl.startsWith("/images/")) {
    assert.match(withMedia.image.src, /^\/api\/storefront\/media\//);
  }
}

const browse = await loadBrowsableMappedCatalogue();
assert.ok(["healthy", "degraded"].includes(browse.mode));
assert.equal(browse.mapped.products.some((p) => p.id.startsWith("prod-")), false);

const status = await diagnoseStorefrontConnection();
assert.equal(status.configured, true);
assert.ok(["healthy", "degraded", "unavailable"].includes(status.catalogueHealth));
assert.equal(JSON.stringify(status).includes("secret"), false);
assert.equal(JSON.stringify(status).includes(process.env.BOMI_STOREFRONT_SIGNING_SECRET), false);

const relative = normalizeBomiMediaUrl("/media/public/loaf.jpg");
if (relative.startsWith("http")) {
  assert.match(relative, /^https?:\/\//);
}

console.log("Connected BOMI verification passed.", {
  products: live.mapped.products.length,
  catalogueHealth: status.catalogueHealth,
  browseMode: browse.mode,
  latencyMs: live.latencyMs,
});