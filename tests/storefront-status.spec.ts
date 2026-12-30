import { test, expect } from "./helpers";

test("demo QA status reports not configured without leaking secrets", async ({ request }) => {
  const response = await request.get("/api/storefront/status");
  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.state).toBe("not_configured");
  expect(body.configured).toBe(false);
  expect(JSON.stringify(body).toLowerCase()).not.toContain("secret");
});

test("demo QA catalogue API serves demonstration products", async ({ request }) => {
  const response = await request.get("/api/storefront/catalogue");
  expect(response.ok()).toBe(true);
  const body = await response.json();
  expect(body.availability).toBe("healthy");
  expect(Array.isArray(body.products)).toBe(true);
  expect(body.products.length).toBeGreaterThan(0);
  expect(body.products.some((p: { id?: string }) => String(p.id).startsWith("prod-"))).toBe(true);
});