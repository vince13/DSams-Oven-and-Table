// Bounded browser smoke test. Uses an isolated copy; never rewrites the host app.
// Requires Node 22+, Playwright and an installed Google Chrome.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium, expect } from "@playwright/test";

const root = process.cwd();
const preview = mkdtempSync(join(tmpdir(), "dsams-catalogue-"));
const port = 3197;
let server;
let browser;
let logs = "";
const timeout = setTimeout(() => { console.error("Browser smoke test exceeded 150 seconds."); server?.kill("SIGTERM"); void browser?.close(); process.exitCode = 1; }, 150_000);

try {
  for (const directory of ["src", "public"]) cpSync(join(root, directory), join(preview, directory), { recursive: true });
  for (const file of ["package.json", "tsconfig.json", "postcss.config.mjs"]) cpSync(join(root, file), join(preview, file));
  symlinkSync(join(root, "node_modules"), join(preview, "node_modules"), "dir");
  // Offline validation only: retain the real shell but use CSS font fallbacks.
  const layoutPath = join(preview, "src/app/layout.tsx");
  let layout = readFileSync(layoutPath, "utf8");
  layout = layout.replace(/^import .* from "next\/font\/google";\n/m, "");
  layout = layout.replace(/const fraunces = Fraunces\([\s\S]*?\n\}\);\n/, "");
  layout = layout.replace(/const manrope = Manrope\([\s\S]*?\n\}\);\n/, "");
  layout = layout.replace(' className={`${fraunces.variable} ${manrope.variable}`}', "");
  writeFileSync(layoutPath, layout);
  writeFileSync(join(preview, "next.config.mjs"), "export default { devIndicators: false };\n");
  server = spawn(process.execPath, [join(root, "node_modules/next/dist/bin/next"), "dev", "--webpack", "--port", String(port), "--hostname", "127.0.0.1"], { cwd: preview, env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" }, stdio: ["ignore", "pipe", "pipe"] });
  server.stdout.on("data", (data) => { logs += data; });
  server.stderr.on("data", (data) => { logs += data; });
  const base = `http://127.0.0.1:${port}`;
  let ready = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    if (server.exitCode !== null) throw new Error(`Preview exited: ${logs}`);
    try { const response = await fetch(`${base}/bread`, { signal: AbortSignal.timeout(1500) }); if (response.ok) { ready = true; break; } } catch {}
    await new Promise((done) => setTimeout(done, 500));
  }
  assert.ok(ready, `Preview did not become ready: ${logs}`);
  browser = await chromium.launch({ channel: "chrome", headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto(`${base}/restaurant`);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Good food.");
  const jollof = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Party Jollof Rice", exact: true }) });
  await expect(jollof).toContainText("₦8,000");
  await expect(jollof.getByRole("link", { name: "Choose options for Party Jollof Rice" })).toBeVisible();
  await expect(jollof.getByRole("button", { name: /Add/ })).toHaveCount(0);
  await page.getByRole("button", { name: /^breakfast$/i }).click();
  await expect(page.getByRole("article")).toHaveCount(4);
  await page.getByRole("button", { name: /^Rice dishes/ }).click();
  await expect(page.getByRole("heading", { name: "Nothing on this table just yet." })).toBeVisible();
  await page.getByRole("button", { name: "Show all items" }).click();
  await page.getByRole("searchbox").fill("not-a-real-dish");
  await expect(page.getByRole("article")).toHaveCount(0);
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page.getByRole("searchbox").fill("grilled fish plantain");
  await expect(page.getByRole("article")).toHaveCount(1);
  console.log("PASS restaurant mandatory price, choice navigation, meal/category/search filters and empty reset");

  await page.goto(`${base}/products/party-jollof-rice`);
  await expect(page.getByText("₦8,000", { exact: true })).toHaveCount(2);
  await page.getByRole("radio", { name: /Grilled fish/ }).check();
  await page.getByRole("radio", { name: /Large/ }).check();
  await page.getByRole("button", { name: "Increase quantity" }).click();
  await expect(page.getByRole("button", { name: "Add to order · ₦20,000" })).toBeEnabled();
  await page.getByRole("button", { name: "Add to order · ₦20,000" }).click();
  await expect(page.getByText("Added to your order", { exact: true })).toBeVisible();
  const cart = await page.evaluate(() => JSON.parse(localStorage.getItem("dsams-demo-cart-items")));
  assert.equal(cart[0].unitPrice, 1000000);
  assert.equal(cart[0].quantity, 2);
  assert.equal(cart[0].selectedVariations.length, 2);
  await page.reload();
  await expect(page.getByRole("link", { name: "Shopping cart with 2 items" })).toBeVisible();
  console.log("PASS full selected unit/quantity price, cart variations and persistence");

  await page.goto(`${base}/products/vanilla-celebration-cake`);
  await page.getByRole("radio", { name: /8 inch/ }).check();
  await page.getByRole("radio", { name: /Red velvet/ }).check();
  await expect(page.getByRole("button", { name: "Add to order · ₦64,000" })).toBeEnabled();
  await page.goto(`${base}/products/wedding-and-event-cake`);
  await expect(page.getByRole("heading", { name: "Price on enquiry" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Add to order/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Enquire about this cake" })).toHaveAttribute("href", /type=custom-cake&product=wedding-and-event-cake/);
  await page.goto(`${base}/products/not-in-the-catalogue`);
  await expect(page.getByRole("heading", { name: "This little delight is missing." })).toBeVisible();
  console.log("PASS cake size/flavour totals, enquiry-only guard and unknown product page");

  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ["/bread", "/cakes", "/products"]) {
      await page.goto(`${base}${route}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.getByRole("article").first()).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      assert.equal(overflow, false, `${route} overflows at ${width}px`);
      const brokenImages = await page.locator("img").evaluateAll((images) => images.filter((image) => image.complete && image.naturalWidth === 0).map((image) => image.src));
      assert.deepEqual(brokenImages, [], `${route} has broken images`);
    }
  }
  await page.goto(`${base}/bakery`);
  await expect(page).toHaveURL(`${base}/bread`);
  assert.deepEqual(errors, [], "Browser runtime errors");
  console.log("PASS bread/cake/all catalogue at 375/768/1440px, image loading, bakery alias and no runtime errors");
} catch (error) {
  console.error(error);
  console.error(logs.slice(-14000));
  process.exitCode = 1;
} finally {
  clearTimeout(timeout);
  await browser?.close();
  if (server && server.exitCode === null) {
    server.kill("SIGTERM");
    await Promise.race([new Promise((done) => server.once("exit", done)), new Promise((done) => setTimeout(done, 5000))]);
    if (server.exitCode === null) server.kill("SIGKILL");
  }
  if (existsSync(preview)) rmSync(preview, { recursive: true, force: true });
}
