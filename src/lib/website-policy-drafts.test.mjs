import assert from "node:assert/strict";
import test from "node:test";
import {
  ALLERGENS_POLICY_DRAFT,
  PRIVACY_POLICY_DRAFT,
  REFUNDS_POLICY_DRAFT,
  TERMS_POLICY_DRAFT,
  WEBSITE_POLICY_DRAFTS,
} from "./website-policy-drafts.ts";

test("four review drafts are complete and unpublished", () => {
  for (const draft of Object.values(WEBSITE_POLICY_DRAFTS)) {
    assert.equal(draft.status, "review");
    assert.equal(draft.ownerApproval, "required");
    assert.equal(draft.publication, "unpublished");
    assert.ok(draft.body.length > 80);
    assert.doesNotMatch(draft.body, /Owner input required|Draft structure only/i);
    assert.doesNotMatch(draft.body, /Moniepoint/i);
  }
  assert.match(PRIVACY_POLICY_DRAFT.body, /careers\/privacy/);
  assert.match(PRIVACY_POLICY_DRAFT.body, /Online card payment is being connected/);
  assert.match(PRIVACY_POLICY_DRAFT.body, /Guest checkout is open/);
  assert.doesNotMatch(PRIVACY_POLICY_DRAFT.body, /Online ordering is not open yet/);
  assert.doesNotMatch(TERMS_POLICY_DRAFT.body, /not yet offered for public ordering/);
  assert.match(TERMS_POLICY_DRAFT.body, /Submitting an order is a request/);
  assert.match(REFUNDS_POLICY_DRAFT.body, /automatic card reversal/);
  assert.match(ALLERGENS_POLICY_DRAFT.body, /absence of an allergen label does not mean the item is safe/);
  assert.match(ALLERGENS_POLICY_DRAFT.body, /do not include verified ingredient lists or allergen flags/);
});
