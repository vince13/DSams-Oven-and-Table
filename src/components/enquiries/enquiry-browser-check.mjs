// Run with: node src/components/enquiries/enquiry-browser-check.mjs
// Uses the existing Playwright dependency and installed Chrome; starts a bounded local dev server.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";

const origin = "http://127.0.0.1:3187";
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "--webpack", "--hostname", "127.0.0.1", "--port", "3187"], { stdio: ["ignore", "pipe", "pipe"] });
let log = "";
server.stdout.on("data", (chunk) => { log = (log + chunk).slice(-18000); });
server.stderr.on("data", (chunk) => { log = (log + chunk).slice(-18000); });
let browser;
const deadline = setTimeout(() => { console.error("Browser check exceeded its 150-second limit.\n", log); server.kill("SIGTERM"); process.exit(1); }, 150000);
try {
  let ready = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    if (server.exitCode !== null) throw new Error(`Dev server exited: ${log}`);
    try { const response = await fetch(`${origin}/about`); if (response.ok) { ready = true; break; } } catch { /* Wait for the local server. */ }
    await delay(500);
  }
  assert.ok(ready, `Dev server did not become ready.\n${log}`);
  browser = await chromium.launch({ channel: "chrome", headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto(`${origin}/about`);
  await page.getByRole("heading", { name: "Proposed story · editable draft" }).waitFor();
  assert.equal(await page.locator("h1").count(), 1);
  console.log("PASS: About story is explicitly a proposed draft.");

  await page.goto(`${origin}/contact`);
  await page.getByText("070 483 11757", { exact: true }).first().waitFor();
  await page.getByRole("heading", { name: "Opening hours" }).waitFor();
  assert.ok(await page.locator('main a[href^="tel:"]').count() > 0);
  assert.ok(await page.locator('main a[href^="mailto:"]').count() > 0);
  assert.equal(await page.locator("main iframe").count(), 0);
  await page.getByLabel("Customer name *", { exact: true }).fill("Sample Guest");
  await page.getByRole("button", { name: "Save demo enquiry" }).click();
  await page.getByRole("heading", { name: "Please check your enquiry" }).waitFor();
  console.log("PASS: Contact shows confirmed phone and email, sample hours and a working reused form.");

  const options = JSON.stringify([{ variationName: "Flavour", optionName: "Vanilla" }]);
  await page.goto(`${origin}/enquiries?${new URLSearchParams({ type: "custom-cake", product: "not-a-real-product", options })}`);
  await page.getByText(/The linked product was not found/).waitFor();
  assert.equal(await page.getByLabel("Enquiry type *", { exact: true }).inputValue(), "custom-cake");
  assert.equal(await page.getByLabel("Preferred options (optional)", { exact: true }).inputValue(), "Flavour: Vanilla");
  const productSelect = page.getByLabel("Product (optional)", { exact: true });
  const productSlug = await productSelect.locator("option").nth(1).getAttribute("value");
  assert.ok(productSlug);
  await page.goto(`${origin}/enquiries?${new URLSearchParams({ type: "bulk-bread", product: productSlug, options: "Large" })}`);
  await page.getByRole("button", { name: "Save demo enquiry" }).waitFor({ state: "visible" });
  assert.equal(await productSelect.inputValue(), productSlug);
  assert.equal(await page.getByLabel("Enquiry type *", { exact: true }).inputValue(), "bulk-bread");
  await page.getByRole("button", { name: "Save demo enquiry" }).click();
  await page.getByRole("heading", { name: "Please check your enquiry" }).waitFor();
  assert.equal(await page.locator('main [role="alert"]').evaluate((element) => element === document.activeElement), true);
  await page.locator('main [role="alert"] a').first().click();
  assert.equal(await page.locator("#enquiry-name").evaluate((element) => element === document.activeElement), true);
  console.log("PASS: Query prefills, unknown-product notice and accessible error-summary focus.");

  await page.getByLabel("Customer name *", { exact: true }).fill("Sample Guest");
  await page.getByLabel("Phone number *", { exact: true }).fill("+1 202 555 0100");
  await page.getByLabel("Email address (optional)", { exact: true }).fill("guest@example.com");
  await page.getByLabel("Your message *", { exact: true }).fill("A fictional gathering for twenty guests with sample options.");
  await page.getByLabel(/I am using fictitious information/).check();
  await page.evaluate(() => {
    Storage.prototype.setItem = function () { throw new DOMException("Test storage block", "SecurityError"); };
  });
  await page.getByRole("button", { name: "Save demo enquiry" }).click();
  await page.getByRole("heading", { name: "The local demo could not be saved" }).waitFor();
  assert.equal(await page.getByLabel("Customer name *", { exact: true }).inputValue(), "Sample Guest");
  console.log("PASS: Storage failure is explained without discarding entries.");

  // A fresh navigation restores the native Storage prototype; enter fictitious data again.
  await page.reload();
  await page.getByLabel("Customer name *", { exact: true }).fill("Sample Guest");
  await page.getByLabel("Phone number *", { exact: true }).fill("+1 202 555 0100");
  await page.getByLabel("Your message *", { exact: true }).fill("A fictional gathering for twenty guests with sample options.");
  await page.getByLabel(/I am using fictitious information/).check();
  const transmissions = [];
  page.on("request", (request) => { if (request.method() !== "GET") transmissions.push(`${request.method()} ${request.url()}`); });
  await page.getByRole("button", { name: "Save demo enquiry" }).click();
  await page.getByRole("heading", { name: "A little preview of what’s next." }).waitFor();
  await page.getByText("Local-only reference", { exact: true }).waitFor();
  const records = await page.evaluate(() => JSON.parse(localStorage.getItem("dsams-demo-enquiries") || "[]"));
  assert.equal(records.length, 1);
  assert.match(records[0].reference, /^DS-ENQ-/);
  assert.equal(records[0].type, "bulk-bread");
  assert.match(records[0].message, /Preferred options \(unconfirmed\): Large/);
  assert.deepEqual(transmissions, []);
  await page.getByRole("button", { name: "Start another demo enquiry" }).click();
  assert.equal(await page.getByLabel("Customer name *", { exact: true }).inputValue(), "");
  assert.equal(await page.getByLabel(/I am using fictitious information/).isChecked(), false);
  console.log("PASS: Local-only reference, existing adapter persistence, no submission request and clean reset.");

  await page.setViewportSize({ width: 375, height: 812 });
  for (const path of ["/about", "/contact", "/enquiries"]) {
    await page.goto(`${origin}${path}`);
    await page.locator("h1").waitFor();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `Horizontal overflow: ${path}`);
  }
  console.log("PASS: All three pages fit a 375px mobile viewport.");
  assert.deepEqual(pageErrors, []);
  console.log("PASS: No browser runtime exceptions.");
  await context.close();
} catch (error) {
  console.error(log);
  throw error;
} finally {
  clearTimeout(deadline);
  if (browser) await browser.close();
  server.kill("SIGTERM");
}
