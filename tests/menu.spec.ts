import { test, expect, demoProducts, money, noOverflow, loadedImages } from "./helpers";
import { productPriceRange } from "../src/components/product/product-options";

test("footer Full Menu link navigates to /menu and displays all catalogue items and verified prices", async ({ page, request }) => {
  const sitemapXml = await (await request.get("/sitemap.xml")).text();
  expect(sitemapXml).toContain("<loc>https://dsamsovenandtable.com/menu</loc>");

  await page.goto("/");
  const footerLink = page.getByRole("contentinfo").getByRole("link", { name: "Full Menu", exact: true });
  await expect(footerLink).toBeVisible();
  await footerLink.click();

  await expect(page).toHaveURL(/\/menu$/);
  await expect(page.getByRole("heading", { level: 1, name: /Full Kitchen & Bakery Menu/i })).toBeVisible();
  await loadedImages(page);
  await noOverflow(page);

  // Confirm all 35 catalogue items and their verified price labels are rendered on /menu,
  // while empty categories (e.g. "Lunch & dinner") do not create blank headings.
  await expect(page.getByRole("heading", { name: "Lunch & dinner", exact: true })).toHaveCount(0);

  for (const product of demoProducts) {
    const link = page.locator("article li a", { hasText: product.name }).first();
    await expect(link, `Menu item ${product.name} should be visible`).toBeVisible();

    const row = link.locator("xpath=ancestor::li[1]");
    const range = productPriceRange(product);
    if (product.enquiryOnly) {
      await expect(row).toContainText(`From ${money(range.minimum)}`);
      await expect(row).toContainText("Consultation required");
    } else if (range.minimum === range.maximum) {
      await expect(row).toContainText(money(range.minimum));
    } else {
      await expect(row).toContainText(`${money(range.minimum)} – ${money(range.maximum)}`);
    }

    if (product.availability === "limited") {
      await expect(row).toContainText("Limited availability");
    } else if (product.availability === "pre-order" && !product.enquiryOnly) {
      await expect(row).toContainText("Pre-order");
    } else if (product.availability === "sold-out") {
      await expect(row).toContainText("Currently unavailable");
    }
  }

  // Chapter filtering narrows visible sections cleanly.
  await page.getByRole("button", { name: "Bread Shop", exact: true }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Bread Shop", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Kitchen & Drinks", exact: true })).toHaveCount(0);

  await page.getByRole("button", { name: "Complete menu", exact: true }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Kitchen & Drinks", exact: true })).toBeVisible();
});

test("print mode renders a dedicated A4 print layout without website navigation, footer, or interactive buttons", async ({ page }) => {
  await page.goto("/menu");
  await loadedImages(page);

  await page.emulateMedia({ media: "print" });

  const printState = await page.evaluate(() => {
    const printRoot = document.querySelector('[data-menu-print-root="true"]');
    const screenOnly = [...document.querySelectorAll('[data-menu-screen-only="true"]')];
    const siteHeader = document.querySelector("body > div > header");
    const siteFooter = document.querySelector("body > div > footer");
    return {
      printVisible: printRoot ? getComputedStyle(printRoot).display !== "none" : false,
      screenOnlyVisibleCount: screenOnly.filter((el) => getComputedStyle(el).display !== "none").length,
      headerVisible: siteHeader ? getComputedStyle(siteHeader).display !== "none" : false,
      footerVisible: siteFooter ? getComputedStyle(siteFooter).display !== "none" : false,
      printItemCount: printRoot ? printRoot.querySelectorAll(".menu-print-item").length : 0,
      hasLunchEmptyHeading: printRoot ? [...printRoot.querySelectorAll("h3")].some((h) => h.textContent?.trim() === "Lunch & dinner") : false,
    };
  });

  expect(printState.printVisible).toBe(true);
  expect(printState.screenOnlyVisibleCount).toBe(0);
  expect(printState.headerVisible).toBe(false);
  expect(printState.footerVisible).toBe(false);
  expect(printState.printItemCount).toBe(demoProducts.length);
  expect(printState.hasLunchEmptyHeading).toBe(false);

  const pdfBuffer = await page.pdf({
    format: "A4",
    printBackground: true,
    preferCSSPageSize: true,
  });
  expect(pdfBuffer.byteLength).toBeGreaterThan(20_000);
  expect(pdfBuffer.subarray(0, 4).toString()).toBe("%PDF");
});

test("TV display mode fits 16:9 landscape viewports (1366x768 and 1920x1080) without overflow and supports manual navigation", async ({ page }) => {
  await page.goto("/menu");
  await loadedImages(page);

  for (const viewport of [
    { width: 1366, height: 768 },
    { width: 1920, height: 1080 },
  ]) {
    await page.setViewportSize(viewport);
    await page.getByRole("button", { name: "TV Display", exact: true }).click();
    await expect(page).toHaveURL(/\/menu\?mode=tv$/);

    const tvRegion = page.getByRole("region", { name: "Landscape TV Menu Display" });
    await expect(tvRegion).toBeVisible();

    const boardButtons = page.getByRole("group", { name: "Select TV menu board" }).getByRole("button");
    const boardCount = await boardButtons.count();
    expect(boardCount).toBeGreaterThanOrEqual(2);

    for (let index = 0; index < boardCount; index++) {
      if (index > 0) {
        await page.getByRole("button", { name: "Next TV board" }).click();
      }
      await expect(tvRegion).toContainText(`Board ${index + 1} of ${boardCount}`);

      const metrics = await page.evaluate(() => {
        const root = document.querySelector('[data-menu-tv-root="true"]');
        if (!root) return null;
        const columns = [...root.querySelectorAll("div > section")].map((section) => {
          const el = section.parentElement;
          return el
            ? {
                scrollHeight: el.scrollHeight,
                clientHeight: el.clientHeight,
                scrollWidth: el.scrollWidth,
                clientWidth: el.clientWidth,
              }
            : null;
        }).filter(Boolean);
        return {
          rootScrollW: root.scrollWidth,
          rootClientW: root.clientWidth,
          rootScrollH: root.scrollHeight,
          rootClientH: root.clientHeight,
          docScrollW: document.documentElement.scrollWidth,
          innerW: window.innerWidth,
          overflowingColumns: columns.filter((col) => col && (col.scrollHeight > col.clientHeight + 2 || col.scrollWidth > col.clientWidth + 2)).length,
        };
      });

      expect(metrics).not.toBeNull();
      expect(metrics?.rootScrollW, `${viewport.width}x${viewport.height} board ${index + 1} width`).toBeLessThanOrEqual((metrics?.rootClientW ?? 0) + 1);
      expect(metrics?.rootScrollH, `${viewport.width}x${viewport.height} board ${index + 1} height`).toBeLessThanOrEqual((metrics?.rootClientH ?? 0) + 1);
      expect(metrics?.overflowingColumns, `${viewport.width}x${viewport.height} board ${index + 1} column overflow`).toBe(0);
    }

    await page.getByRole("button", { name: "Exit TV Mode", exact: true }).click();
    await expect(page).toHaveURL(/\/menu$/);
    await expect(tvRegion).toHaveCount(0);
  }
});
