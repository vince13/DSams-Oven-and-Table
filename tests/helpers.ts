import { test as base, expect, type Page, type TestInfo } from "@playwright/test";
import { demoProducts } from "../src/data/products";

export { expect, demoProducts };
export const money = (minor: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(minor / 100);

// Runtime and failed HTTP responses are regressions, even when the visible assertion passes.
export const test = base.extend<{ browserHealth: void }>({
  browserHealth: [async ({ page }, use) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("response", (response) => {
      const path = new URL(response.url()).pathname;
      const unpublishedCareer =
        response.status() === 404 &&
        /^\/careers\/(?!privacy$|not-open$)[^/]+$/.test(path);
      if (response.status() >= 400 && path !== "/favicon.ico" && !unpublishedCareer) {
        errors.push(`${response.status()} ${response.url()}`);
      }
    });
    page.on("console", (message) => { // The browser-requested favicon has a dedicated regression test, avoiding duplicate failures in every flow.
        if (message.type() !== "error" || message.location().url.endsWith("/favicon.ico")) return;
        try {
          const path = new URL(message.location().url).pathname;
          if (
            message.text().includes("404") &&
            /^\/careers\/(?!privacy$|not-open$)[^/]+$/.test(path)
          ) {
            return;
          }
        } catch {
          // Keep the original console error if the location is not a URL.
        }
        errors.push(`${message.text()} (${message.location().url})`);
      });
    await use();
    expect(errors, "Browser exceptions, console errors, and HTTP errors").toEqual([]);
  }, { auto: true }],
});

export async function noOverflow(page: Page) {
  const layout = await page.evaluate(() => ({ width: innerWidth, scroll: document.documentElement.scrollWidth,
    offenders: [...document.querySelectorAll("main *, header *, footer *")].filter((el) => {
      const rect = el.getBoundingClientRect(); return rect.width > 0 && (rect.right > innerWidth + 1 || rect.left < -1);
    }).slice(0, 12).map((el) => ({ tag: el.tagName, text: el.textContent?.slice(0, 100), class: el.className })) }));
  expect(layout.scroll, JSON.stringify(layout)).toBeLessThanOrEqual(layout.width + 1);
}

export async function loadedImages(page: Page) {
  // Force lazy images to load without relying on arbitrary sleeps or networkidle.
  await page.locator("img").evaluateAll((images) => images.forEach((image) => { image.setAttribute("loading", "eager"); }));
  await expect.poll(() => page.locator("img").evaluateAll((images) => images.filter((image) => image instanceof HTMLImageElement && (!image.complete || image.naturalWidth === 0)).map((image) => image.getAttribute("src"))), { timeout: 25_000, message: "Every rendered image should decode successfully" }).toEqual([]);
  await page.evaluate(() => document.fonts.ready);
}

export async function capture(page: Page, info: TestInfo, name: string) {
  await noOverflow(page);
  await loadedImages(page);
  const stillPage = await page.addStyleTag({ content: "html { scroll-behavior: auto !important; overflow-anchor: none !important; }" });
  try {
    // Lazy image layout and a preceding form focus can move the page between frames.
    await expect.poll(() => page.evaluate(async () => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      return window.scrollY;
    })).toBe(0);
    await page.screenshot({ path: info.outputPath(`${name}.png`), fullPage: true, animations: "disabled" });
  } finally {
    await stillPage.evaluate((element) => element.parentNode?.removeChild(element));
  }
}

export async function waitForCartQuantity(page: Page, quantity: number) {
  await expect
    .poll(() =>
      page.evaluate(() =>
        JSON.parse(localStorage.getItem("dsams-demo-cart-items") ?? "[]").reduce(
          (sum: number, item: { quantity?: number }) => sum + (item.quantity ?? 0),
          0,
        ),
      ),
    )
    .toBe(quantity);
}

export async function addJollof(page: Page, quantity = 2) {
  await page.goto("/products/party-jollof-rice");
  await page.getByRole("radio", { name: /Grilled fish/ }).check();
  await page.getByRole("radio", { name: /Large/ }).check();
  for (let i = 1; i < quantity; i++) await page.getByRole("button", { name: "Increase quantity" }).click();
  // 6,500 base + 2,000 fish + 1,500 large = 10,000 per item.
  await expect(page.getByRole("button", { name: `Add to order · ${money(1_000_000 * quantity)}`, exact: true })).toBeEnabled();
  await page.getByRole("button", { name: /^Add to order ·/ }).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("dsams-demo-cart-items") ?? "[]")[0]?.quantity)).toBe(quantity);
}

export function trackSubmissions(page: Page) {
  const requests: string[] = [];
  const origin = new URL(page.url()).origin;
  page.on("request", (request) => {
    if (request.method() !== "GET" || new URL(request.url()).origin !== origin) requests.push(`${request.method()} ${request.url()}`);
  });
  return requests;
}
