import { test } from "node:test";
import assert from "node:assert/strict";
import {
  emptyEnquiryFields, enquiryMessage, enquiryTypes, getEnquiryPrefill,
  localDateToday, optionPrefill, validateEnquiry,
} from "./enquiry-fields.ts";

const products = [{ id: "cake-1", slug: "sample-cake", name: "Sample Cake" }];
const valid = () => ({ ...emptyEnquiryFields(), name: "Sample Guest", phone: "+1 202 555 0100", email: "guest@example.com", message: "A fictional celebration for twenty guests.", demoConsent: true });
const today = "2026-12-01";

test("all six enquiry types validate with fictional details", () => {
  assert.equal(enquiryTypes.length, 6);
  for (const { value } of enquiryTypes) assert.deepEqual(validateEnquiry({ ...valid(), type: value }, today), {});
});
test("blank form provides required-field errors, not optional-field errors", () => {
  assert.deepEqual(Object.keys(validateEnquiry(emptyEnquiryFields(), today)).sort(), ["demoConsent", "message", "name", "phone"]);
});
test("optional email is allowed but malformed email and phone are rejected", () => {
  assert.deepEqual(validateEnquiry({ ...valid(), email: "" }, today), {});
  for (const phone of ["abc1234567", "123", "1".repeat(16)]) assert.ok(validateEnquiry({ ...valid(), phone }, today).phone);
  for (const email of ["guest@", "a b@example.com", "guest@example"]) assert.ok(validateEnquiry({ ...valid(), email }, today).email);
});
test("dates are checked for real calendar values and must not be in the past", () => {
  for (const eventDate of ["2026-11-30", "2027-02-29", "not-a-date"]) assert.ok(validateEnquiry({ ...valid(), eventDate }, today).eventDate);
  for (const eventDate of [today, "2028-02-29"]) assert.equal(validateEnquiry({ ...valid(), eventDate }, today).eventDate, undefined);
  assert.equal(localDateToday(new Date(2026, 11, 1, 23, 59)), today);
});
test("servings must be positive whole numbers with bounded input", () => {
  for (const servings of ["0", "-1", "1.5", "1e3", "100001"]) assert.ok(validateEnquiry({ ...valid(), servings }, today).servings);
  for (const servings of ["", "1", "100000"]) assert.equal(validateEnquiry({ ...valid(), servings }, today).servings, undefined);
});
test("length boundaries are enforced and demo consent is mandatory", () => {
  const errors = validateEnquiry({ ...valid(), name: "a".repeat(101), options: "a".repeat(501), occasion: "a".repeat(101), budget: "a".repeat(101), message: "a".repeat(3001), demoConsent: false }, today);
  for (const key of ["name", "options", "occasion", "budget", "message", "demoConsent"]) assert.ok(errors[key]);
});
test("type, product slug/id, repeated query values and structured options prefill", () => {
  for (const product of ["sample-cake", "cake-1"]) {
    const { initialValues } = getEnquiryPrefill({ type: ["custom-cake", "general"], product, options: JSON.stringify([{ variationName: "Flavour", optionName: "Vanilla" }]) }, products);
    assert.equal(initialValues.type, "custom-cake");
    assert.equal(initialValues.product, "sample-cake");
    assert.equal(initialValues.options, "Flavour: Vanilla");
    assert.equal(initialValues.name, "");
    assert.equal(initialValues.demoConsent, false);
  }
  assert.equal(optionPrefill(["Vanilla", "Two tiers"]), "Vanilla; Two tiers");
  assert.equal(optionPrefill('{"Size":"Large"}'), "Size: Large");
  assert.equal(optionPrefill("x".repeat(10000)).length, 500);
});
test("unknown links get a safe fallback and a clear notice, never customer prefills", () => {
  const result = getEnquiryPrefill({ type: "unknown", product: "not-in-catalogue", name: "Do not copy" }, products);
  assert.equal(result.initialValues.type, "general");
  assert.equal(result.initialValues.product, "");
  assert.equal(result.initialValues.name, "");
  assert.equal(result.notices.length, 2);
});
test("product and options are included in the existing message contract", () => {
  const message = enquiryMessage({ ...valid(), product: "sample-cake", options: "Vanilla" }, products);
  assert.match(message, /Product: Sample Cake \(sample-cake\)/);
  assert.match(message, /Preferred options \(unconfirmed\): Vanilla/);
  assert.match(message, /A fictional celebration/);
});
