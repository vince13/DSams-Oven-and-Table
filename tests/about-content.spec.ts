import { test, expect } from "./helpers";

test("about page shows content review notice until owner approval", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByTestId("content-review-banner")).toBeVisible();
  await expect(page.locator("main h1")).toHaveCount(1);
});