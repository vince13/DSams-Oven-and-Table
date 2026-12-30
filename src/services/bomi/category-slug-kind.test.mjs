import test from "node:test";
import assert from "node:assert/strict";
import { productKindForCategorySlug } from "./category-slug-kind.ts";

test("productKindForCategorySlug maps BOMI commerce slugs for collection pages", () => {
  assert.equal(productKindForCategorySlug("loaves"), "bread");
  assert.equal(productKindForCategorySlug("pastries"), "cake");
  assert.equal(productKindForCategorySlug("rice"), "restaurant");
  assert.equal(productKindForCategorySlug("drinks"), "drink");
  assert.equal(productKindForCategorySlug("bundles"), "bundle");
  assert.equal(productKindForCategorySlug("unknown-slug"), null);
});