import test from "node:test";
import assert from "node:assert/strict";
import {
  fetchLiveMappedCatalogue,
  loadBrowsableMappedCatalogue,
  readCatalogueCacheMeta,
  resetCatalogueResilienceCache,
} from "./catalogue-resilience.ts";
import { mapBomiCatalogue } from "./map-catalogue.ts";

const PRODUCT = "11111111-1111-4111-8111-111111111111";

function bomiPayload() {
  return {
    products: [
      {
        id: PRODUCT,
        slug: "party-jollof-rice",
        name: "Party Jollof Rice",
        description: "Rice",
        productType: "menu_item",
        attributes: { legacyProductId: "prod-party-jollof" },
        categorySlug: "rice",
        categoryName: "Rice",
        variants: [
          {
            id: "22222222-2222-4222-8222-222222222222",
            sku: "JOL-1",
            name: "Regular",
            optionValues: {},
            amountMinor: 720000,
            availabilityStatus: "in_stock",
          },
        ],
        media: [],
      },
    ],
  };
}

test("browse cache serves degraded catalogue without mixing storefront keys", async () => {
  const original = {
    BOMI_API_URL: process.env.BOMI_API_URL,
    BOMI_STOREFRONT_KEY_PREFIX: process.env.BOMI_STOREFRONT_KEY_PREFIX,
    BOMI_STOREFRONT_SIGNING_SECRET: process.env.BOMI_STOREFRONT_SIGNING_SECRET,
  };
  const originalFetch = globalThis.fetch;
  let liveCalls = 0;
  try {
    resetCatalogueResilienceCache();
    process.env.BOMI_API_URL = "https://bomi.example.test";
    process.env.BOMI_STOREFRONT_KEY_PREFIX = "sf_00000000000000aa";
    process.env.BOMI_STOREFRONT_SIGNING_SECRET = "test-secret";

    globalThis.fetch = async () => {
      liveCalls += 1;
      if (liveCalls === 1) {
        return new Response(JSON.stringify(bomiPayload()), { status: 200 });
      }
      return new Response("upstream down", { status: 503 });
    };

    const healthy = await loadBrowsableMappedCatalogue();
    assert.equal(healthy.mode, "healthy");
    assert.equal(healthy.mapped.products.length, 1);

    const degraded = await loadBrowsableMappedCatalogue();
    assert.equal(degraded.mode, "degraded");
    assert.equal(degraded.mapped.products[0]?.id, PRODUCT);
    assert.ok(degraded.refreshedAt);

    const meta = readCatalogueCacheMeta();
    assert.equal(meta.hasCache, true);
    assert.equal(meta.storefrontKey, "sf_00000000000000aa");

    process.env.BOMI_STOREFRONT_KEY_PREFIX = "sf_different_storefront";
    resetCatalogueResilienceCache();
    globalThis.fetch = async () => new Response("upstream down", { status: 503 });
    await assert.rejects(loadBrowsableMappedCatalogue());

    resetCatalogueResilienceCache();
    process.env.BOMI_STOREFRONT_KEY_PREFIX = "sf_00000000000000aa";
    globalThis.fetch = async () => new Response(JSON.stringify(bomiPayload()), { status: 200 });
    await fetchLiveMappedCatalogue();
    assert.equal(readCatalogueCacheMeta().storefrontKey, "sf_00000000000000aa");
  } finally {
    globalThis.fetch = originalFetch;
    resetCatalogueResilienceCache();
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

test("mapped demo IDs never appear in resilience cache path", () => {
  const mapped = mapBomiCatalogue(bomiPayload());
  assert.equal(mapped.products.some((product) => product.id.startsWith("prod-")), false);
});

test("failed live refresh does not overwrite a valid in-process snapshot", async () => {
  const original = {
    BOMI_API_URL: process.env.BOMI_API_URL,
    BOMI_STOREFRONT_KEY_PREFIX: process.env.BOMI_STOREFRONT_KEY_PREFIX,
    BOMI_STOREFRONT_SIGNING_SECRET: process.env.BOMI_STOREFRONT_SIGNING_SECRET,
  };
  const originalFetch = globalThis.fetch;
  let liveCalls = 0;
  try {
    resetCatalogueResilienceCache();
    process.env.BOMI_API_URL = "https://bomi.example.test";
    process.env.BOMI_STOREFRONT_KEY_PREFIX = "sf_00000000000000aa";
    process.env.BOMI_STOREFRONT_SIGNING_SECRET = "test-secret";
    globalThis.fetch = async () => {
      liveCalls += 1;
      if (liveCalls === 1) {
        return new Response(JSON.stringify(bomiPayload()), { status: 200 });
      }
      return new Response(JSON.stringify({ code: "storefront_unauthorized" }), { status: 401 });
    };
    const first = await fetchLiveMappedCatalogue();
    const cachedAt = first.refreshedAt;
    const degraded = await loadBrowsableMappedCatalogue();
    assert.equal(degraded.mode, "degraded");
    assert.equal(degraded.refreshedAt, cachedAt);
    assert.equal(degraded.mapped.products[0]?.id, PRODUCT);
  } finally {
    globalThis.fetch = originalFetch;
    resetCatalogueResilienceCache();
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});