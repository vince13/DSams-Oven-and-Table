import test from "node:test";
import assert from "node:assert/strict";
import { mapBomiCatalogue, resolveMappedProduct } from "./map-catalogue.ts";
import {
  resolveProductImages,
  isAllowedMediaTarget,
  normalizeBomiMediaUrl,
  GENERIC_PRODUCT_IMAGE,
} from "./images.ts";
import { resetCatalogueResilienceCache } from "./catalogue-resilience.ts";
import { migrateSavedCart, matchCatalogueProduct } from "../../lib/cart-migration.ts";
import { storefrontIsConfigured } from "../../lib/storefront-status.ts";
import { assertLiveCatalogueItems, StaleCatalogueError } from "./order-guard.ts";
import { diagnoseStorefrontConnection, resetStorefrontStatusCache } from "./status.ts";
import { websiteIdentityBySlug } from "./website-identity.ts";

const VARIANT = "22222222-2222-4222-8222-222222222222";
const PRODUCT = "11111111-1111-4111-8111-111111111111";

function bomiProduct(overrides = {}) {
  return {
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
        id: VARIANT,
        sku: "JOL-1",
        name: "Regular",
        optionValues: {},
        amountMinor: 720000,
        availabilityStatus: "in_stock",
      },
    ],
    media: [],
    ...overrides,
  };
}

test("existing website slugs resolve to the matching BOMI product", () => {
  const mapped = mapBomiCatalogue({
    products: [
      bomiProduct({
        slug: "jollof-party",
        attributes: { websiteSlug: "party-jollof-rice", legacyProductId: "prod-party-jollof" },
      }),
    ],
  });
  assert.equal(resolveMappedProduct(mapped, "party-jollof-rice")?.id, PRODUCT);
  assert.equal(resolveMappedProduct(mapped, "jollof-party")?.id, PRODUCT);
  assert.equal(resolveMappedProduct(mapped, "party-jollof-rice")?.slug, "party-jollof-rice");
});

test("unmapped and conflicting product URLs stay unavailable", () => {
  const mapped = mapBomiCatalogue({
    products: [
      bomiProduct({
        slug: "party-jollof-rice",
        attributes: { legacyProductId: "prod-classic-loaf" },
      }),
      bomiProduct({
        id: "33333333-3333-4333-8333-333333333333",
        slug: "classic-sandwich-loaf",
        name: "Classic Sandwich Loaf",
        attributes: {},
      }),
    ],
  });
  assert.equal(resolveMappedProduct(mapped, "party-jollof-rice"), undefined);
  assert.equal(resolveMappedProduct(mapped, "missing-dish"), undefined);
  assert.equal(resolveMappedProduct(mapped, "classic-sandwich-loaf")?.name, "Classic Sandwich Loaf");
});

test("duplicate website slug claims do not silently pick a product", () => {
  const mapped = mapBomiCatalogue({
    products: [
      bomiProduct({ slug: "party-jollof-rice" }),
      bomiProduct({
        id: "33333333-3333-4333-8333-333333333333",
        slug: "party-jollof-rice",
        name: "Other rice",
      }),
    ],
  });
  assert.equal(mapped.products.length, 0);
  assert.equal(resolveMappedProduct(mapped, "party-jollof-rice"), undefined);
});

test("saved demonstration cart items migrate to BOMI IDs and refreshed prices", () => {
  const catalogue = mapBomiCatalogue({ products: [bomiProduct()] }).products;
  const restored = migrateSavedCart(
    [
      {
        lineId: "prod-party-jollof",
        productId: "prod-party-jollof",
        slug: "party-jollof-rice",
        name: "Party Jollof Rice",
        quantity: 3,
        unitPrice: 1,
        selectedVariations: [{ optionName: "Regular" }],
      },
    ],
    catalogue,
  );
  assert.equal(restored.items.length, 1);
  assert.equal(restored.items[0]?.productId, PRODUCT);
  assert.equal(restored.items[0]?.variantId, VARIANT);
  assert.equal(restored.items[0]?.quantity, 3);
  assert.equal(restored.items[0]?.unitPrice, 720000);
  assert.equal(restored.unresolvedItems.length, 0);
});

test("unmatched and ambiguous cart items stay visible without destroying other lines", () => {
  const catalogue = mapBomiCatalogue({
    products: [
      bomiProduct(),
      bomiProduct({
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        slug: "classic-sandwich-loaf",
        name: "Classic Sandwich Loaf",
        attributes: { kind: "bread" },
        variants: [
          {
            id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
            sku: "BRD-1",
            name: "Regular",
            optionValues: {},
            amountMinor: 150000,
            availabilityStatus: "in_stock",
          },
        ],
      }),
    ],
  }).products;
  const restored = migrateSavedCart(
    [
      {
        productId: "prod-party-jollof",
        slug: "party-jollof-rice",
        name: "Party Jollof Rice",
        quantity: 2,
      },
      {
        productId: "prod-missing",
        slug: "retired-special",
        name: "Retired special",
        quantity: 1,
      },
    ],
    catalogue,
  );
  assert.equal(restored.items.length, 1);
  assert.equal(restored.items[0]?.quantity, 2);
  assert.equal(restored.unresolvedItems.length, 1);
  assert.match(restored.unresolvedItems[0]?.reason ?? "", /no longer in the current catalogue/);
  assert.equal(
    matchCatalogueProduct(
      { slug: "party-jollof-rice" },
      [
        { ...catalogue[0], id: "one" },
        { ...catalogue[0], id: "two" },
      ],
    ),
    "ambiguous",
  );
});

test("sold-out BOMI products cannot be restored as orderable cart lines", () => {
  const catalogue = mapBomiCatalogue({
    products: [
      bomiProduct({
        variants: [
          {
            id: VARIANT,
            sku: "JOL-1",
            name: "Regular",
            optionValues: {},
            amountMinor: 720000,
            availabilityStatus: "out_of_stock",
          },
        ],
      }),
    ],
  }).products;
  const restored = migrateSavedCart(
    [{ productId: "prod-party-jollof", slug: "party-jollof-rice", name: "Party Jollof Rice", quantity: 1 }],
    catalogue,
  );
  assert.equal(restored.items.length, 0);
  assert.equal(restored.unresolvedItems.length, 1);
  assert.match(restored.unresolvedItems[0]?.reason ?? "", /cannot be ordered/);
});

test("BOMI replacement images take precedence over existing photographs", () => {
  const images = resolveProductImages({
    slug: "party-jollof-rice",
    name: "Party Jollof Rice",
    media: [{ url: "https://media.example.test/new-jollof.jpg", altText: "New jollof" }],
  });
  assert.match(images.image.src, /^\/api\/storefront\/media\//);
  assert.equal(images.image.alt, "New jollof");
});

test("existing D Sams photographs remain when BOMI has no replacement", () => {
  const identity = websiteIdentityBySlug("party-jollof-rice");
  const images = resolveProductImages({
    slug: "party-jollof-rice",
    name: "Party Jollof Rice",
    media: [],
  });
  assert.equal(images.image.src, identity?.image.src);
  assert.notEqual(images.image.src, GENERIC_PRODUCT_IMAGE.src);
});

test("generic fallback is used only when neither image exists", () => {
  const images = resolveProductImages({
    slug: "brand-new-bomi-item",
    name: "Brand new item",
    media: [],
  });
  assert.equal(images.image.src, GENERIC_PRODUCT_IMAGE.src);
});

test("relative BOMI media paths resolve against the configured API base", () => {
  const original = {
    BOMI_API_URL: process.env.BOMI_API_URL,
    BOMI_STOREFRONT_KEY_PREFIX: process.env.BOMI_STOREFRONT_KEY_PREFIX,
    BOMI_STOREFRONT_SIGNING_SECRET: process.env.BOMI_STOREFRONT_SIGNING_SECRET,
    BOMI_MEDIA_BASE_URL: process.env.BOMI_MEDIA_BASE_URL,
  };
  try {
    process.env.BOMI_API_URL = "https://api.bomi.example.test";
    process.env.BOMI_STOREFRONT_KEY_PREFIX = "sf_test";
    process.env.BOMI_STOREFRONT_SIGNING_SECRET = "secret";
    assert.equal(
      normalizeBomiMediaUrl("/media/public/loaf.jpg"),
      "https://api.bomi.example.test/media/public/loaf.jpg",
    );
  } finally {
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

test("media proxy allowlist rejects unauthorised origins and credentials", () => {
  assert.equal(
    isAllowedMediaTarget(new URL("https://media.example.test/loaf.jpg"), ["https://media.example.test"]),
    true,
  );
  assert.equal(
    isAllowedMediaTarget(new URL("https://evil.example.test/loaf.jpg"), ["https://media.example.test"]),
    false,
  );
  assert.equal(
    isAllowedMediaTarget(new URL("https://user:pass@media.example.test/loaf.jpg"), ["https://media.example.test"]),
    false,
  );
  assert.equal(isAllowedMediaTarget(new URL("file:///etc/passwd"), ["https://media.example.test"]), false);
});

test("connected catalogue never includes demonstration product IDs", () => {
  const mapped = mapBomiCatalogue({ products: [bomiProduct()] });
  assert.equal(mapped.products.some((product) => product.id.startsWith("prod-")), false);
  assert.equal(mapped.products[0]?.id, PRODUCT);
});

test("orders cannot be created from demonstration product data", () => {
  const products = mapBomiCatalogue({ products: [bomiProduct()] }).products;
  assert.throws(
    () => assertLiveCatalogueItems(products, [{ productId: "prod-party-jollof", variantId: VARIANT, quantity: 1 }]),
    StaleCatalogueError,
  );
  assert.throws(
    () =>
      assertLiveCatalogueItems(products, [
        { productId: PRODUCT, variantId: "99999999-9999-4999-8999-999999999999", quantity: 1 },
      ]),
    /current option/,
  );
  assert.doesNotThrow(() =>
    assertLiveCatalogueItems(products, [{ productId: PRODUCT, variantId: VARIANT, quantity: 1 }]),
  );
});

test("status helper treats configured failures as connected-mode rather than demo", () => {
  assert.equal(storefrontIsConfigured({ state: "not_configured", configured: false }), false);
  assert.equal(storefrontIsConfigured({ state: "authentication_failed", configured: true }), true);
  assert.equal(storefrontIsConfigured({ state: "temporarily_unavailable", configured: true }), true);
  assert.equal(storefrontIsConfigured({ connected: true }), true);
});

test("status diagnostics distinguish configuration and upstream failures without secrets", async () => {
  const original = {
    BOMI_API_URL: process.env.BOMI_API_URL,
    BOMI_STOREFRONT_KEY_PREFIX: process.env.BOMI_STOREFRONT_KEY_PREFIX,
    BOMI_STOREFRONT_SIGNING_SECRET: process.env.BOMI_STOREFRONT_SIGNING_SECRET,
  };
  const originalFetch = globalThis.fetch;
  try {
    delete process.env.BOMI_API_URL;
    delete process.env.BOMI_STOREFRONT_KEY_PREFIX;
    delete process.env.BOMI_STOREFRONT_SIGNING_SECRET;
    resetStorefrontStatusCache();
    const missing = await diagnoseStorefrontConnection();
    assert.equal(missing.state, "not_configured");
    assert.equal(JSON.stringify(missing).includes("secret"), false);

    process.env.BOMI_API_URL = "https://bomi.example.test";
    process.env.BOMI_STOREFRONT_KEY_PREFIX = "sf_00000000000000aa";
    process.env.BOMI_STOREFRONT_SIGNING_SECRET = "super-secret-value";
    resetStorefrontStatusCache();
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ code: "storefront_unauthorized", message: "nope" }), { status: 401 });
    const unauthorized = await diagnoseStorefrontConnection();
    assert.equal(unauthorized.state, "authentication_failed");
    assert.equal(JSON.stringify(unauthorized).includes("super-secret-value"), false);
    assert.equal(JSON.stringify(unauthorized).includes("sf_00000000000000aa"), false);

    resetStorefrontStatusCache();
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ code: "storefront_not_published", message: "draft" }), { status: 404 });
    const unpublished = await diagnoseStorefrontConnection();
    assert.equal(unpublished.state, "storefront_unavailable");

    resetStorefrontStatusCache();
    globalThis.fetch = async () => new Response("timeout", { status: 503 });
    const unavailable = await diagnoseStorefrontConnection();
    assert.equal(unavailable.state, "temporarily_unavailable");

    resetStorefrontStatusCache();
    resetCatalogueResilienceCache();
    globalThis.fetch = async () => new Response(JSON.stringify({ products: [] }), { status: 200 });
    const connected = await diagnoseStorefrontConnection();
    assert.equal(connected.state, "connected");
    assert.equal(connected.catalogueAvailable, true);
    assert.equal(connected.catalogueHealth, "healthy");
  } finally {
    resetCatalogueResilienceCache();
    globalThis.fetch = originalFetch;
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    resetStorefrontStatusCache();
  }
});
