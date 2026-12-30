import { test, expect, noOverflow } from "./helpers";

test("primary shopping destinations are discoverable in mobile navigation", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "desktop-1440", "Desktop uses inline navigation");
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  const mobile = page.getByRole("dialog", { name: "Navigation menu" });
  await expect(mobile.getByRole("link", { name: "Restaurant" })).toBeVisible();
  await expect(mobile.getByRole("link", { name: "Bakery" })).toBeVisible();
  await expect(mobile.getByRole("link", { name: "Bread" })).toBeVisible();
  await expect(mobile.getByRole("link", { name: "Cakes" })).toBeVisible();
  await expect(mobile.getByRole("link", { name: "Shop all" })).toBeVisible();
  await expect(mobile.getByRole("link", { name: "Full menu" })).toBeVisible();
  await expect(mobile.getByRole("link", { name: "Custom order" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(mobile).toBeHidden();
  await noOverflow(page);
});

test("desktop header exposes shop all and more menu destinations", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-1440", "Desktop header layout");
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await expect(nav.getByRole("link", { name: "Shop all" })).toBeVisible();
  await page.getByRole("button", { name: "More" }).click();
  await expect(page.getByRole("menu").getByRole("menuitem", { name: "Full menu" })).toBeVisible();
  await noOverflow(page);
});