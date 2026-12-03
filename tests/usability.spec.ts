import type { Page } from "@playwright/test";
import { expect, test, capture, demoProducts, noOverflow } from "./helpers";

import { createCartItem } from "@/lib/cart-helpers";

test("bakery landing connects its dedicated shops and only lists baked products", async ({ page }) => {
  await page.goto("/bakery");
  await expect(page).toHaveURL(/\/bakery$/);
  const collections = page.getByRole("navigation", { name: "Bakery collections" });
  await expect(collections.getByRole("link", { name: "Visit the bread shop" })).toHaveAttribute("href", "/bread");
  await expect(collections.getByRole("link", { name: "Explore cakes & pastries" })).toHaveAttribute("href", "/cakes");
  const bakedProducts = demoProducts.filter((product) => ["bread", "cake", "pastry"].includes(product.kind) || product.categoryId === "bread-bundles");
  const names = await page.locator("#catalogue-results").getByRole("heading").allTextContents();
  expect([...names].sort()).toEqual(bakedProducts.map((product) => product.name).sort());
});

test("cake inspiration gallery supports arrows, thumbnails and keyboard selection", async ({ page }, info) => {
  await page.goto("/products/wedding-and-event-cake");
  await expect(page.getByText(/These are different sample cakes/)).toBeVisible();
  const gallery = page.locator("#product-gallery-image");
  const thumbnails = page.getByRole("group", { name: /gallery thumbnails/ }).getByRole("button");
  await expect(thumbnails).toHaveCount(3);
  await expect(thumbnails.nth(0)).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Next product image" }).click();
  await expect(gallery.getByRole("img")).toHaveAttribute("alt", /Alternative design inspiration: a single-tier/);
  await expect(thumbnails.nth(1)).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Previous product image" }).click();
  await expect(thumbnails.nth(0)).toHaveAttribute("aria-pressed", "true");
  await thumbnails.nth(2).focus();
  await page.keyboard.press("Enter");
  await expect(thumbnails.nth(2)).toHaveAttribute("aria-pressed", "true");
  await expect(thumbnails.nth(2)).toBeFocused();
  await capture(page, info, "cake-inspiration-gallery");
});

test("selected cake size and flavour prefill the custom-order enquiry", async ({ page }) => {
  await page.goto("/products/vanilla-celebration-cake");
  await page.getByRole("radio", { name: /10 inch/ }).check();
  await page.getByRole("radio", { name: /Red velvet/ }).check();
  await page.getByRole("link", { name: "Want a different design? Enquire" }).click();
  await expect(page.getByLabel("Enquiry type *", { exact: true })).toHaveValue("custom-cake");
  await expect(page.getByLabel("Product (optional)", { exact: true })).toHaveValue("vanilla-celebration-cake");
  await expect(page.getByLabel("Preferred options (optional)", { exact: true })).toHaveValue("Size: 10 inch; Flavour: Red velvet");
});

test("small-screen layout respects reduced motion without horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const route of ["/", "/bakery", "/products/wedding-and-event-cake", "/enquiries"]) {
    await page.goto(route);
    await noOverflow(page);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe("auto");
  }
});

const cartItems = ["weekend-bread-box", "cinnamon-rolls"].map((slug) => createCartItem(demoProducts.find((product) => product.slug === slug)!, [], 1));

async function seedCart(page: Page) {
  await page.addInitScript((items) => {
    if (sessionStorage.getItem("usability-seeded")) return;
    localStorage.setItem("dsams-demo-cart-items", JSON.stringify(items));
    sessionStorage.setItem("usability-seeded", "true");
  }, cartItems);
}

test("mobile navigation closes when selecting the current section", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/restaurant");
  const trigger = page.getByRole("button", { name: "Open navigation menu" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Navigation menu" });
  const currentLink = dialog.getByRole("link", { name: "Restaurant", exact: true });
  await expect(currentLink).toBeFocused();
  await currentLink.press("Enter");
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
});

test("keyboard removal keeps focus in the cart, including its empty state", async ({ page }) => {
  await seedCart(page);
  await page.goto("/cart");
  const first = page.getByRole("button", { name: "Remove Weekend Bread Box" });
  await first.focus();
  await first.press("Enter");
  const second = page.getByRole("button", { name: "Remove Cinnamon Rolls" });
  await expect(second).toBeFocused();
  await second.press("Enter");
  await expect(page.getByRole("heading", { name: "Something delicious belongs here." })).toBeFocused();
  await expect(page.getByRole("status")).toContainText("Cinnamon Rolls removed from your cart.");
});

test("privacy reset moves focus through confirmation, cancellation and deletion", async ({ page }) => {
  await seedCart(page);
  await page.goto("/checkout");
  await page.getByRole("button", { name: "Use fictitious sample details" }).click();
  await page.getByRole("button", { name: "Review demo order" }).click();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Create local demo order" }).click();
  await expect(page).toHaveURL(/\/order-confirmation\/DS-DEMO-/);
  const reset = page.getByRole("button", { name: "Delete saved demo orders", exact: true });
  await reset.click();
  const confirm = page.getByRole("button", { name: "Yes, delete demo orders" });
  await expect(confirm).toBeFocused();
  await page.getByRole("button", { name: "Keep them" }).click();
  await expect(reset).toBeFocused();
  await reset.click();
  await confirm.press("Enter");
  await expect(page.getByRole("heading", { name: "Saved demo orders deleted." })).toBeFocused();
  expect(await page.evaluate(() => localStorage.getItem("dsams-demo-orders"))).toBeNull();
});

test("enquiry success and restart retain an accessible focus target", async ({ page }) => {
  await page.goto("/enquiries");
  await page.getByLabel("Customer name *", { exact: true }).fill("Fictitious Guest");
  await page.getByLabel("Phone number *", { exact: true }).fill("00000000000");
  await page.getByLabel("Your message *", { exact: true }).fill("A fictional request for a sample gathering only.");
  await page.getByLabel(/I am using fictitious information/).check();
  await page.getByRole("button", { name: "Save demo enquiry" }).click();
  const success = page.getByRole("status").filter({ has: page.getByRole("heading", { name: "A little preview of what’s next." }) });
  await expect(success).toBeFocused();
  await page.getByRole("button", { name: "Start another demo enquiry" }).click();
  await expect(page.getByRole("heading", { name: "Tell us what you have in mind." })).toBeFocused();
  await expect(page.getByLabel("Customer name *", { exact: true })).toHaveValue("");
});
