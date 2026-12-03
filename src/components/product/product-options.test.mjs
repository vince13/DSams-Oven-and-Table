import assert from "node:assert/strict";
import test from "node:test";
import { demoProducts } from "../../data/products.ts";
import { unitPriceFor } from "../../lib/format.ts";
import { getEnquiryPrefill } from "../enquiries/enquiry-fields.ts";
import { productCollection, productEnquiryHref, productPriceRange, requiresEnquiry } from "./product-options.ts";

const jollof = demoProducts.find((product) => product.slug === "party-jollof-rice");
const cake = demoProducts.find((product) => product.slug === "vanilla-celebration-cake");
const wedding = demoProducts.find((product) => product.slug === "wedding-and-event-cake");

test("jollof starting price includes its mandatory protein, not the bare rice price", () => {
  assert.deepEqual(productPriceRange(jollof), { minimum: 800000, maximum: 1000000 });
  assert.equal(unitPriceFor(jollof.price, [{ priceDelta: 200000 }, { priceDelta: 150000 }]), 1000000);
});

test("cake size and flavour are both included in the selected unit and quantity total", () => {
  assert.deepEqual(productPriceRange(cake), { minimum: 4500000, maximum: 8400000 });
  const unitPrice = unitPriceFor(cake.price, [{ priceDelta: 1500000 }, { priceDelta: 400000 }]);
  assert.equal(unitPrice, 6400000);
  assert.equal(unitPrice * 3, 19200000);
});

test("catalogue ranges equal the extrema of all valid option combinations", () => {
  for (const product of demoProducts) {
    let totals = [product.price];
    for (const variation of product.variations ?? []) {
      const deltas = variation.options.map((option) => option.priceDelta);
      if (!variation.required) deltas.push(0);
      totals = totals.flatMap((total) => deltas.map((delta) => total + delta));
    }
    assert.deepEqual(productPriceRange(product), { minimum: Math.min(...totals), maximum: Math.max(...totals) }, product.slug);
  }
});

test("optional extras may be omitted, including when they have a discount", () => {
  const product = { ...jollof, price: 1000, variations: [{ id: "extras", required: false, options: [{ priceDelta: -100 }, { priceDelta: 300 }] }] };
  assert.deepEqual(productPriceRange(product), { minimum: 900, maximum: 1300 });
  product.variations[0].options = [{ priceDelta: 300 }];
  assert.deepEqual(productPriceRange(product), { minimum: 1000, maximum: 1300 });
});

test("empty option lists do not produce infinite catalogue prices", () => {
  assert.deepEqual(productPriceRange({ ...jollof, price: 1000, variations: [{ required: true, options: [] }] }), { minimum: 1000, maximum: 1000 });
});

test("both explicit enquiry-only and pre-order products require an enquiry", () => {
  assert.equal(requiresEnquiry(wedding), true);
  assert.equal(requiresEnquiry({ ...jollof, availability: "pre-order" }), true);
  assert.equal(requiresEnquiry({ ...jollof, enquiryOnly: true }), true);
  assert.equal(requiresEnquiry(jollof), false);
});

test("product breadcrumbs distinguish bread bundles from meal bundles", () => {
  assert.equal(productCollection({ ...jollof, kind: "bundle", categoryId: "bread-bundles" }).href, "/bread");
  assert.equal(productCollection({ ...jollof, kind: "bundle", categoryId: "bundles" }).href, "/restaurant");
  assert.equal(productCollection({ ...cake, kind: "pastry" }).href, "/cakes");
});

test("selected cake options survive the product-to-enquiry handoff", () => {
  const selections = cake.variations.map((variation) => {
    const option = variation.options.at(-1);
    return { variationId: variation.id, variationName: variation.name, optionId: option.id, optionName: option.name, priceDelta: option.priceDelta };
  });
  const url = new URL(productEnquiryHref(cake, selections), "https://example.test");
  const { initialValues } = getEnquiryPrefill(Object.fromEntries(url.searchParams), [cake]);
  assert.equal(initialValues.product, cake.slug);
  assert.equal(initialValues.type, "custom-cake");
  assert.equal(initialValues.options, "Size: 10 inch; Flavour: Red velvet");
  assert.equal(new URL(productEnquiryHref(cake), "https://example.test").searchParams.has("options"), false);
});

test("enquiry links preserve product context and use the appropriate enquiry type", () => {
  for (const [product, type] of [[jollof, "restaurant"], [cake, "custom-cake"], [{ ...jollof, kind: "bundle", categoryId: "bread-bundles" }, "bulk-bread"]]) {
    const url = new URL(productEnquiryHref(product), "https://example.test");
    assert.equal(url.searchParams.get("type"), type);
    assert.equal(url.searchParams.get("product"), product.slug);
  }
});
