import test from "node:test";
import assert from "node:assert/strict";
import { envValueLooksLikePlaceholder, storefrontEnvDiagnostics } from "./env-health.ts";

test("placeholder detection rejects angle-bracket documentation values", () => {
  assert.equal(envValueLooksLikePlaceholder("<issued-secret>"), true);
  assert.equal(envValueLooksLikePlaceholder("real-hmac-secret-value-here"), false);
});

test("storefront diagnostics require a real key prefix shape", () => {
  const diag = storefrontEnvDiagnostics({
    BOMI_API_URL: "https://bomi.example.test",
    BOMI_STOREFRONT_KEY_PREFIX: "sf_c27bf29d309daea4",
    BOMI_STOREFRONT_SIGNING_SECRET: "super-secret",
  });
  assert.equal(diag.configured, true);
  const placeholders = storefrontEnvDiagnostics({
    BOMI_API_URL: "https://bomi.example.test",
    BOMI_STOREFRONT_KEY_PREFIX: "sf_c27bf29d309daea4",
    BOMI_STOREFRONT_SIGNING_SECRET: "<issued-secret>",
  });
  assert.equal(placeholders.configured, false);
  assert.equal(placeholders.placeholderSecret, true);
});