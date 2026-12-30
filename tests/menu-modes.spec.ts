import { test, expect, noOverflow } from "./helpers";

test("TV menu mode hides site chrome and fits the viewport", async ({ page }, testInfo) => {
  await page.setViewportSize(
    testInfo.project.name === "mobile-375"
      ? { width: 375, height: 667 }
      : testInfo.project.name === "tablet-768"
        ? { width: 768, height: 1024 }
        : { width: 1440, height: 900 },
  );
  await page.goto("/menu?mode=tv");
  await expect(page.locator(".tv-shell")).toBeVisible();
  await expect(page.locator('[data-menu-root][data-menu-mode="tv"]')).toHaveCount(1);
  await expect(page.getByRole("banner").first()).toBeHidden();
  await expect(page.getByRole("contentinfo")).toBeHidden();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
  expect(overflow).toBe(false);
});

test("print menu root is present for print styles", async ({ page }) => {
  await page.goto("/menu");
  await expect(page.locator('[data-menu-root="true"]')).toBeVisible();
  await expect(page.locator('[data-menu-print-root="true"]')).toHaveCount(1);
  await noOverflow(page);
});