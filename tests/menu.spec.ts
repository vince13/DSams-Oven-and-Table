import fs from "node:fs/promises";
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
      hasLunchEmptyHeading: printRoot
        ? [...printRoot.querySelectorAll("h3")].some((h) => h.textContent?.trim() === "Lunch & dinner")
        : false,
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

test("TV display fits 1280x720, 1366x768, and 1920x1080 without overflow and supports rotation, selection, reordering, and MP4 export", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-1440", "TV landscape & 1080p MP4 generation runs once on desktop profile");

  await page.goto("/menu");
  await loadedImages(page);

  // 1. Verify all three 16:9 landscape TV resolutions across all boards (zero clipping / zero scrollbars)
  for (const viewport of [
    { width: 1280, height: 720 },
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
        const columns = [...root.querySelectorAll('[data-tv-column="true"]')].map((el) => ({
          scrollHeight: el.scrollHeight,
          clientHeight: el.clientHeight,
          scrollWidth: el.scrollWidth,
          clientWidth: el.clientWidth,
        }));
        return {
          rootScrollW: root.scrollWidth,
          rootClientW: root.clientWidth,
          rootScrollH: root.scrollHeight,
          rootClientH: root.clientHeight,
          overflowingColumns: columns.filter(
            (col) => col.scrollHeight > col.clientHeight + 2 || col.scrollWidth > col.clientWidth + 2,
          ).length,
          columnCount: columns.length,
        };
      });

      expect(metrics).not.toBeNull();
      expect(metrics?.columnCount).toBeGreaterThan(0);
      expect(metrics?.rootScrollW, `${viewport.width}x${viewport.height} board ${index + 1} width`).toBeLessThanOrEqual((metrics?.rootClientW ?? 0) + 1);
      expect(metrics?.rootScrollH, `${viewport.width}x${viewport.height} board ${index + 1} height`).toBeLessThanOrEqual((metrics?.rootClientH ?? 0) + 1);
      expect(metrics?.overflowingColumns, `${viewport.width}x${viewport.height} board ${index + 1} column overflow`).toBe(0);
    }

    await page.getByRole("button", { name: "Exit TV Mode", exact: true }).click();
    await expect(page).toHaveURL(/\/menu$/);
  }

  // 2. Test Download for TV dialog: selection, reordering, duration configuration, PNG & H.264 MP4 export
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.getByRole("button", { name: "Download for TV", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: /Download for TV/i });
  await expect(dialog).toBeVisible();

  // Select none -> cannot export or launch TV sequence
  await dialog.getByRole("button", { name: "Select none", exact: true }).click();
  await expect(dialog.getByRole("button", { name: /Download USB MP4 Video/i })).toBeDisabled();
  await expect(dialog.getByRole("button", { name: /Play Selected Sequence/i })).toBeDisabled();

  // Select all -> test reordering: move screen 2 up to Slide #1, keep only 2 screens for fast deterministic export & rotation test
  await dialog.getByRole("button", { name: "Select all", exact: true }).click();
  const thirdCheckbox = dialog.locator('input[type="checkbox"]').nth(2);
  await thirdCheckbox.uncheck();

  // Swap slide 2 ("Kitchen & Drinks · Bread Shop") into position #1
  await dialog.getByRole("button", { name: /Move Kitchen & Drinks · Bread Shop up/i }).click();
  await expect(dialog.getByText(/Slide 1 of 2: Kitchen & Drinks · Bread Shop/)).toBeVisible();

  // Configure per-screen duration = 3s and verify Simple cut default
  const durationInputs = dialog.locator('input[type="number"]');
  await durationInputs.nth(0).fill("3");
  await durationInputs.nth(1).fill("3");
  await expect(dialog.getByText("2 screens · 6s loop")).toBeVisible();
  await expect(dialog.getByRole("radio", { name: /Simple cut/i })).toHaveAttribute("aria-checked", "true");

  // Secondary PNG export produces valid 1080p PNG
  const [pngDownload] = await Promise.all([
    page.waitForEvent("download"),
    dialog.getByRole("button", { name: /Download PNG for Kitchen & Drinks · Bread Shop/i }).click(),
  ]);
  const pngPath = testInfo.outputPath("tv-slide-1.png");
  await pngDownload.saveAs(pngPath);
  const pngBuf = await fs.readFile(pngPath);
  expect(pngBuf.subarray(1, 4).toString()).toBe("PNG");

  // Primary MP4 export generates valid H.264 fast-start MP4 & inline <video> plays cleanly
  const [mp4Download] = await Promise.all([
    page.waitForEvent("download"),
    dialog.getByRole("button", { name: /Download USB MP4 Video/i }).click(),
  ]);
  expect(mp4Download.suggestedFilename()).toBe("dsams-tv-menu-1080p.mp4");
  const mp4Path = testInfo.outputPath("dsams-tv-menu-1080p.mp4");
  await mp4Download.saveAs(mp4Path);
  const mp4Buf = await fs.readFile(mp4Path);
  expect(mp4Buf.byteLength).toBeGreaterThan(20_000);
  expect(mp4Buf.subarray(4, 8).toString()).toBe("ftyp");
  const moovIdx = mp4Buf.indexOf("moov");
  const mdatIdx = mp4Buf.indexOf("mdat");
  expect(moovIdx).toBeGreaterThan(8);
  expect(moovIdx).toBeLessThan(mdatIdx);

  const previewVideo = dialog.locator("video");
  await expect(previewVideo).toBeVisible();
  await expect.poll(() => previewVideo.evaluate((v: HTMLVideoElement) => v.readyState)).toBeGreaterThanOrEqual(3);
  await previewVideo.evaluate(async (video: HTMLVideoElement) => {
    video.muted = true;
    await video.play();
  });
  await expect.poll(() => previewVideo.evaluate((v: HTMLVideoElement) => v.currentTime), { timeout: 5_000 }).toBeGreaterThan(0.15);
  const videoStats = await previewVideo.evaluate((video: HTMLVideoElement) => ({
    width: video.videoWidth,
    height: video.videoHeight,
    duration: video.duration,
    paused: video.paused,
  }));
  expect(videoStats.width).toBe(1920);
  expect(videoStats.height).toBe(1080);
  expect(videoStats.duration).toBeGreaterThan(5.5);
  expect(videoStats.duration).toBeLessThan(6.5);

  // 3. Apply custom ordered 2-screen sequence to Live TV -> verify automatic rotation & looping + Pause/Resume + Keyboard
  await dialog.getByRole("button", { name: "Play Selected Sequence in Live TV Mode", exact: true }).click();
  const tvRegion = page.getByRole("region", { name: "Landscape TV Menu Display" });
  await expect(tvRegion).toBeVisible();
  await expect(tvRegion.getByRole("heading", { level: 1 })).toHaveText("Kitchen & Drinks · Bread Shop");
  await expect(tvRegion).toContainText("Board 1 of 2");

  // Wait for 3s auto-rotation to Board 2 and then loop back to Board 1
  await expect(tvRegion).toContainText("Board 2 of 2", { timeout: 5_000 });
  await expect(tvRegion.getByRole("heading", { level: 1 })).toHaveText("Kitchen & Drinks");

  // Pause -> confirm it stays on Board 2 beyond 3.5s
  await tvRegion.getByRole("button", { name: "Pause automatic rotation" }).click();
  await expect(tvRegion).toContainText("(Paused)");
  await page.waitForTimeout(3_400);
  await expect(tvRegion).toContainText("Board 2 of 2");

  // Resume + Keyboard ArrowLeft/ArrowRight
  await tvRegion.getByRole("button", { name: "Resume automatic rotation" }).click();
  await expect(tvRegion).toContainText("(Auto · 3s)");
  await page.keyboard.press("ArrowRight");
  await expect(tvRegion).toContainText("Board 1 of 2");

  // 4. Single-screen mode verification
  await tvRegion.getByRole("button", { name: "Download for TV", exact: true }).click();
  const tvDialog = page.getByRole("dialog", { name: /Download for TV/i });
  await tvDialog.getByRole("button", { name: "Select none", exact: true }).click();
  await tvDialog.locator('input[type="checkbox"]').first().check();
  await tvDialog.getByRole("button", { name: "Play Selected Sequence in Live TV Mode", exact: true }).click();
  await expect(tvRegion).toContainText("Board 1 of 1");
  await expect(tvRegion.getByRole("button", { name: /Pause automatic rotation/i })).toHaveCount(0);

  // Escape exits cleanly
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/\/menu$/);
});

test("TV typography & font-size presets update Live TV and exports cleanly across 720p, 768p, and 1080p without clipping or changing Online/Print typography", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-1440", "TV typography & 1080p MP4 export check runs once on desktop profile");

  await page.goto("/menu");
  await loadedImages(page);

  // Capture baseline Online & Print dish title font sizes
  const baselineOnlineSize = await page.locator("article li a").first().evaluate((el) => getComputedStyle(el).fontSize);
  const baselinePrintSize = await page.locator('[data-menu-print-root="true"] .menu-print-item span').first().evaluate((el) => getComputedStyle(el).fontSize);

  // Check default Compact Live TV font size at 1366x768
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.getByRole("button", { name: "TV Display", exact: true }).click();
  const tvRegion = page.getByRole("region", { name: "Landscape TV Menu Display" });
  await expect(tvRegion).toHaveAttribute("data-tv-font", "signature");
  await expect(tvRegion).toHaveAttribute("data-tv-size", "compact");
  const compactDishPx = await page.locator(".tv-item-name").first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));

  // Switch font -> "Crisp Sans-Serif" and preset -> "Large" (122%), then verify clean reflow & larger typography at 1280x720 and 1366x768
  await tvRegion.getByRole("button", { name: "Download for TV", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: /Download for TV/i });
  await dialog.getByRole("radio", { name: /Crisp Sans-Serif/i }).click();
  await dialog.getByRole("radio", { name: "Large", exact: true }).click();
  await expect(dialog.getByText("122% scale")).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Reset typography" })).toBeEnabled();
  await dialog.getByRole("button", { name: "Play Selected Sequence in Live TV Mode", exact: true }).click();

  await expect(tvRegion).toHaveAttribute("data-tv-font", "clean-sans");
  await expect(tvRegion).toHaveAttribute("data-tv-size", "large");
  const largeDishPx = await page.locator(".tv-item-name").first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(largeDishPx).toBeGreaterThan(compactDishPx * 1.15);

  // Switch to "Extra Large" (136%) and verify EVERY screen across 1280x720, 1366x768, and 1920x1080 (no column overflow, no overlapping prices)
  await tvRegion.getByRole("button", { name: "Download for TV", exact: true }).click();
  await dialog.getByRole("radio", { name: "Extra Large", exact: true }).click();
  await expect(dialog.getByText("136% scale")).toBeVisible();
  await expect(dialog.getByText(/distributes the full menu across \d+ clean screens/i)).toBeVisible();
  await dialog.getByRole("button", { name: "Play Selected Sequence in Live TV Mode", exact: true }).click();

  await expect(tvRegion).toHaveAttribute("data-tv-size", "extra-large");
  for (const viewport of [
    { width: 1280, height: 720 },
    { width: 1366, height: 768 },
    { width: 1920, height: 1080 },
  ]) {
    await page.setViewportSize(viewport);
    const screenButtons = page.getByRole("group", { name: "Select TV menu board" }).getByRole("button");
    const count = await screenButtons.count();
    expect(count).toBeGreaterThanOrEqual(5);

    for (let idx = 0; idx < count; idx++) {
      await screenButtons.nth(idx).click();
      await expect(tvRegion).toContainText(`Board ${idx + 1} of ${count}`);

      const check = await page.evaluate(() => {
        const root = document.querySelector('[data-menu-tv-root="true"]');
        if (!root) return null;
        const columns = [...root.querySelectorAll('[data-tv-column="true"]')];
        const overflowing = columns.filter(
          (col) => col.scrollHeight > col.clientHeight + 2 || col.scrollWidth > col.clientWidth + 2,
        ).length;
        const overlappingPrices = [...root.querySelectorAll(".tv-item-row")].filter((row) => {
          const name = row.querySelector(".tv-item-name")?.getBoundingClientRect();
          const price = row.querySelector(".tv-item-price")?.getBoundingClientRect();
          if (!name || !price) return false;
          return name.right > price.left + 2 && Math.abs(name.top - price.top) < 12;
        }).length;
        return {
          rootScrollW: root.scrollWidth,
          rootClientW: root.clientWidth,
          rootScrollH: root.scrollHeight,
          rootClientH: root.clientHeight,
          overflowing,
          overlappingPrices,
        };
      });
      expect(check).not.toBeNull();
      expect(check?.rootScrollW).toBeLessThanOrEqual((check?.rootClientW ?? 0) + 1);
      expect(check?.rootScrollH).toBeLessThanOrEqual((check?.rootClientH ?? 0) + 1);
      expect(check?.overflowing, `Extra Large ${viewport.width}x${viewport.height} screen ${idx + 1}`).toBe(0);
      expect(check?.overlappingPrices, `Extra Large ${viewport.width}x${viewport.height} price overlap`).toBe(0);
    }
  }

  // Test Reset typography & MP4 export with Bold Contrast + Standard (110%)
  await page.setViewportSize({ width: 1366, height: 768 });
  await tvRegion.getByRole("button", { name: "Download for TV", exact: true }).click();
  await dialog.getByRole("button", { name: "Reset typography" }).click();
  await expect(dialog.getByText("100% scale")).toBeVisible();
  await expect(dialog.getByRole("radio", { name: /Signature Editorial/i })).toHaveAttribute("aria-checked", "true");

  await dialog.getByRole("radio", { name: /Bold Contrast/i }).click();
  await dialog.getByRole("radio", { name: "Standard", exact: true }).click();
  // Select only first 2 screens at 3s for fast verified MP4 generation with Bold Contrast + 110%
  await dialog.getByRole("button", { name: "Select none", exact: true }).click();
  await dialog.locator('input[type="checkbox"]').nth(0).check();
  await dialog.locator('input[type="checkbox"]').nth(1).check();
  const durationInputs = dialog.locator('input[type="number"]');
  await durationInputs.nth(0).fill("3");
  await durationInputs.nth(1).fill("3");

  const [mp4Download] = await Promise.all([
    page.waitForEvent("download"),
    dialog.getByRole("button", { name: /Download USB MP4 Video/i }).click(),
  ]);
  const mp4Path = testInfo.outputPath("dsams-tv-bold-standard.mp4");
  await mp4Download.saveAs(mp4Path);
  const mp4Buf = await fs.readFile(mp4Path);
  expect(mp4Buf.byteLength).toBeGreaterThan(20_000);
  expect(mp4Buf.subarray(4, 8).toString()).toBe("ftyp");

  // Exit back to Online menu -> confirm Online & Print typography untouched
  await dialog.getByRole("button", { name: "Close TV export dialog" }).click();
  await tvRegion.getByRole("button", { name: "Exit TV Mode", exact: true }).click();
  await expect(page).toHaveURL(/\/menu$/);
  expect(await page.locator("article li a").first().evaluate((el) => getComputedStyle(el).fontSize)).toBe(baselineOnlineSize);
  expect(await page.locator('[data-menu-print-root="true"] .menu-print-item span').first().evaluate((el) => getComputedStyle(el).fontSize)).toBe(baselinePrintSize);
});
