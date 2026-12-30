import { test, expect } from "./helpers";

test("about page no longer shows the content review notice after owner approval", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByTestId("content-review-banner")).toHaveCount(0);
  await expect(page.locator("main h1")).toHaveCount(1);
});