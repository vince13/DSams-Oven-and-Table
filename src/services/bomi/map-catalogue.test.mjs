import test from "node:test";
import assert from "node:assert/strict";
import { mapBomiCatalogue, mapBomiProduct } from "./map-catalogue.ts";
import { proxiedMediaUrl } from "./images.ts";
import { signStorefrontRequest } from "./sign.ts";
import { bomiStorefrontConfigured } from "./config.ts";

test("uses approved website copy when BOMI description still has demonstration wording", () => {
  const mapped = mapBomiProduct(
    {
      id: "8a6e75ee-8a92-4739-af69-3ba44246dfbe",
      slug: "party-jollof-rice",
      name: "Party Jollof Rice",
      description: "Our sample party-style jollof is cooked with a rich tomato base.",
      productType: "menu_item",
      attributes: { legacyProductId: "prod-party-jollof" },
      categorySlug: "rice",
      categoryName: "Rice",
      variants: [
        {
          id: "22222222-2222-4222-8222-222222222222",
          sku: "P-1",
          name: "Regular",
          optionValues: {},
          amountMinor: 800000,
          availabilityStatus: "in_stock",
        },
      ],
      media: [],
    },
    "party-jollof-rice",
  );
  assert.doesNotMatch(mapped?.description ?? "", /\bsample\b/i);
  assert.match(mapped?.description ?? "", /party-style jollof/i);
});

test("maps menu_item bakery categories from commerce category slug, not as restaurant", () => {
  const croissants = mapBomiProduct({
    id: "11111111-1111-4111-8111-111111111111",
    slug: "butter-croissants",
    name: "Butter Croissants",
    description: "Pastry",
    productType: "menu_item",
    attributes: {},
    categorySlug: "pastries",
    categoryName: "Pastries",
    variants: [
      {
        id: "22222222-2222-4222-8222-222222222222",
        sku: "P-1",
        name: "Regular",
        optionValues: {},
        amountMinor: 150000,
        availabilityStatus: "in_stock",
      },
    ],
    media: [],
  });
  assert.equal(croissants?.kind, "cake");
  const loaf = mapBomiProduct({
    id: "33333333-3333-4333-8333-333333333333",
    slug: "classic-sandwich-loaf",
    name: "Classic Sandwich Loaf",
    description: "Loaf",
    productType: "menu_item",
    attributes: {},
    categorySlug: "loaves",
    categoryName: "Loaves",
    variants: [
      {
        id: "44444444-4444-4444-8444-444444444444",
        sku: "L-1",
        name: "Regular",
        optionValues: {},
        amountMinor: 100000,
        availabilityStatus: "in_stock",
      },
    ],
    media: [],
  });
  assert.equal(loaf?.kind, "bread");
});

test("maps a published BOMI product onto the website product contract", () => {
  const product = mapBomiProduct({
    id: "11111111-1111-4111-8111-111111111111",
    slug: "agege-bread",
    name: "Agege Bread",
    description: "Soft loaf",
    productType: "goods",
    attributes: { kind: "bread" },
    categorySlug: "bread",
    categoryName: "Bread",
    variants: [
      {
        id: "22222222-2222-4222-8222-222222222222",
        sku: "BRD-1",
        name: "Regular",
        optionValues: {},
        amountMinor: 150000,
        availabilityStatus: "in_stock",
      },
    ],
    media: [{ url: "https://media.example.test/loaf.jpg", altText: "Loaf" }],
  });
  assert.equal(product?.kind, "bread");
  assert.equal(product?.price, 150000);
  assert.equal(product?.defaultVariantId, "22222222-2222-4222-8222-222222222222");
  assert.match(product?.image.src ?? "", /^\/api\/storefront\/media\/[A-Za-z0-9_-]+$/);
});

test("maps multiple variants to a required website option", () => {
  const mapped = mapBomiCatalogue({
    products: [
      {
        id: "11111111-1111-4111-8111-111111111111",
        slug: "party-jollof-rice",
        name: "Party Jollof Rice",
        description: "Rice",
        productType: "menu_item",
        attributes: {},
        categorySlug: "rice",
        categoryName: "Rice",
        variants: [
          {
            id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
            sku: "JOL-1",
            name: "Chicken",
            optionValues: {},
            amountMinor: 650000,
            availabilityStatus: "in_stock",
          },
          {
            id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
            sku: "JOL-2",
            name: "Fish",
            optionValues: {},
            amountMinor: 700000,
            availabilityStatus: "in_stock",
          },
        ],
        media: [],
      },
    ],
  });
  assert.equal(mapped.products[0]?.variations?.[0]?.id, "bomi-variant");
  assert.equal(mapped.products[0]?.variations?.[0]?.options[1]?.priceDelta, 50000);
  assert.equal(mapped.categories[0]?.id, "rice");
  assert.equal(mapped.products[0]?.image.src, "/images/jollof-rice.jpg");
});

test("serves existing website photographs from /images without the media proxy", () => {
  const previous = process.env.NEXT_PUBLIC_SITE_URL;
  process.env.NEXT_PUBLIC_SITE_URL = "https://dsamsovenandtable.com";
  try {
    assert.equal(
      proxiedMediaUrl("https://dsamsovenandtable.com/images/milk-bread.jpg"),
      "/images/milk-bread.jpg",
    );
    const product = mapBomiProduct({
      id: "11111111-1111-4111-8111-111111111111",
      slug: "weekend-bread-box",
      name: "Weekend Bread Box",
      description: "Bread",
      productType: "goods",
      attributes: { kind: "bread" },
      categorySlug: "bread",
      categoryName: "Bread",
      variants: [
        {
          id: "22222222-2222-4222-8222-222222222222",
          sku: "BRD-1",
          name: "Standard",
          optionValues: {},
          amountMinor: 150000,
          availabilityStatus: "in_stock",
        },
      ],
      media: [
        {
          url: "https://dsamsovenandtable.com/images/milk-bread.jpg",
          altText: "Bread box",
        },
      ],
    });
    assert.equal(product?.image.src, "/images/milk-bread.jpg");
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
    else process.env.NEXT_PUBLIC_SITE_URL = previous;
  }
});

test("signs storefront requests without exposing the secret in headers", () => {
  const signed = signStorefrontRequest({
    keyPrefix: "sf_00000000000000aa",
    signingSecret: "test-secret",
    method: "GET",
    path: "/api/v1/storefront/catalogue",
    timestamp: "1700000000",
    nonce: "abcd",
  });
  assert.equal(signed.headers["x-storefront-key"], "sf_00000000000000aa");
  assert.equal(signed.headers["x-storefront-signature"]?.length, 64);
  assert.equal(JSON.stringify(signed).includes("test-secret"), false);
});

test("treats missing BOMI credentials as disconnected", () => {
  assert.equal(bomiStorefrontConfigured({}), false);
  assert.equal(
    bomiStorefrontConfigured({
      BOMI_API_URL: "https://bomi-gtxf.onrender.com",
      BOMI_STOREFRONT_KEY_PREFIX: "sf_00000000000000aa",
      BOMI_STOREFRONT_SIGNING_SECRET: "secret",
    }),
    true,
  );
});
