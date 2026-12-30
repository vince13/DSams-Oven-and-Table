import assert from "node:assert/strict";
import test from "node:test";
import { approvedCatalogueCopy } from "./catalogue-approved-copy.ts";
import { catalogueApprovedDescriptions } from "../data/catalogue-approved-descriptions.ts";

test("approved catalogue copy covers all 35 website slugs without sample wording", () => {
  assert.equal(Object.keys(catalogueApprovedDescriptions).length, 35);
  for (const [slug, copy] of Object.entries(catalogueApprovedDescriptions)) {
    assert.equal(approvedCatalogueCopy(slug), copy);
    assert.doesNotMatch(copy.description, /\bsample\b/i);
    assert.doesNotMatch(copy.shortDescription, /\bsample\b/i);
  }
});