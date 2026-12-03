import { expect, test, type Page } from "@playwright/test";
import { demoProducts } from "@/data/products";
import { createCartItem, defaultSelections } from "@/lib/cart-helpers";

// Restored carts are validated against the demo catalogue, just like user-added items.
const loafProduct = demoProducts.find((product) => product.slug === "butter-croissants")!;
const mealProduct = demoProducts.find((product) => product.slug === "party-jollof-rice")!;
const loaf = createCartItem(loafProduct, defaultSelections(loafProduct), 2);
const meal = createCartItem(mealProduct, defaultSelections(mealProduct), 1);

async function seedCart(page: Page) {
  await page.addInitScript((items) => {
    if (!localStorage.getItem("ordering-test-seeded")) {
      localStorage.setItem("dsams-demo-cart-items", JSON.stringify(items));
      localStorage.setItem("ordering-test-seeded", "true");
    }
  }, [loaf, meal]);
}

async function reviewSample(page: Page, delivery = false) {
  await seedCart(page);
  await page.goto("/checkout");
  await page.getByRole("button", { name: "Use fictitious sample details" }).click();
  if (delivery) await page.getByRole("radio", { name: /Local delivery/ }).check();
  await page.getByLabel("Order notes").fill("Fictitious note for this test only.");
  await page.getByRole("button", { name: "Review demo order" }).click();
  await expect(page.getByRole("heading", { name: "Your demo, at a glance." })).toBeVisible();
}

test("empty cart and direct checkout offer a usable return to shopping", async ({ page }) => {
  await page.goto("/cart");
  await expect(page.getByRole("heading", { name: "Something delicious belongs here." })).toBeVisible();
  await page.goto("/checkout");
  await expect(page.getByRole("heading", { name: "Something delicious belongs here." })).toBeVisible();
  await expect(page.getByRole("link", { name: "Explore the menu" })).toHaveAttribute("href", "/restaurant");
});

test("unified cart supports quantity, options, removal and persistence", async ({ page }) => {
  await seedCart(page);
  await page.goto("/cart");
  const bread = page.getByRole("article", { name: loaf.name });
  await expect(bread.getByText("Pack: 2 croissants")).toBeVisible();
  await bread.getByRole("button", { name: "Increase quantity" }).click();
  await expect(bread.locator("output")).toHaveText("3");
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("dsams-demo-cart-items") || "[]")[0]?.quantity)).toBe(3);
  await page.reload();
  await expect(bread.locator("output")).toHaveText("3");
  await page.getByRole("button", { name: `Remove ${meal.name}` }).click();
  await expect(page.getByRole("article", { name: meal.name })).toHaveCount(0);
  await page.getByRole("button", { name: `Remove ${loaf.name}` }).click();
  await expect(page.getByRole("heading", { name: "Something delicious belongs here." })).toBeVisible();
});

test("required fields produce a focusable linked error summary", async ({ page }) => {
  await seedCart(page);
  await page.goto("/checkout");
  await page.getByRole("button", { name: "Review demo order" }).click();
  const summary = page.getByRole("main").getByRole("alert");
  await expect(summary).toContainText("A few things need your attention");
  await expect(summary).toBeFocused();
  await summary.getByRole("link", { name: /fictitious guest name/ }).click();
  await expect(page.getByLabel("Fictitious guest name")).toBeFocused();
  await expect(page.getByRole("button", { name: "Create local demo order" })).toHaveCount(0);
});

test("delivery review, acknowledgement, single submission, confirmation reload and privacy reset", async ({ page }) => {
  await reviewSample(page, true);
  await expect(page.getByText("guest@example.test", { exact: true })).toBeVisible();
  await expect(page.getByText("12 Example Lane", { exact: true })).toBeVisible();
  await expect(page.getByText("Pack: 2 croissants").first()).toBeVisible();
  await page.getByRole("button", { name: "Create local demo order" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Confirm that all details are fictitious");
  expect(await page.evaluate(() => localStorage.getItem("dsams-demo-orders"))).toBeNull();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Create local demo order" }).evaluate((button: HTMLButtonElement) => { button.click(); button.click(); });
  await expect(page).toHaveURL(/\/order-confirmation\/DS-DEMO-/);
  await expect(page.getByText("Local demo saved", { exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("dsams-demo-orders") || "[]").length)).toBe(1);
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("dsams-demo-cart-items") || "[]").length)).toBe(0);
  await page.reload();
  await expect(page.getByText("guest@example.test", { exact: true })).toBeVisible();
  await expect(page.getByText("Sample estimate: 45–75 minutes", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Delete saved demo orders" }).click();
  await page.getByRole("button", { name: "Yes, delete demo orders" }).click();
  await expect(page.getByRole("heading", { name: "Saved demo orders deleted." })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("dsams-demo-orders"))).toBeNull();
});

test("an order-storage write failure preserves cart and details and allows one successful retry", async ({ page }) => {
  await reviewSample(page);
  await page.getByRole("checkbox").check();
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Object.defineProperty(window, "restoreOrderStorage", { value: () => { Storage.prototype.setItem = original; }, configurable: true });
    Storage.prototype.setItem = function(key, value) { if (key === "dsams-demo-orders") throw new DOMException("Test quota", "QuotaExceededError"); original.call(this, key, value); };
  });
  await page.getByRole("button", { name: "Create local demo order" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Your cart and entered details have not been cleared");
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("dsams-demo-cart-items") || "[]").length)).toBe(2);
  await expect(page.getByText("guest@example.test", { exact: true })).toBeVisible();
  await page.evaluate(() => { (window as unknown as { restoreOrderStorage: () => void }).restoreOrderStorage(); });
  await page.getByRole("button", { name: "Create local demo order" }).click();
  await expect(page).toHaveURL(/\/order-confirmation\/DS-DEMO-/);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("dsams-demo-orders") || "[]").length)).toBe(1);
});

test("mobile collection checkout has no horizontal overflow and omits the stale delivery address", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await reviewSample(page);
  await expect(page.getByText("12 Example Lane", { exact: true })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Create local demo order" }).click();
  await expect(page).toHaveURL(/\/order-confirmation\/DS-DEMO-/);
  await expect(page.getByText("Demo collection — do not travel to collect", { exact: true })).toBeVisible();
  const order = await page.evaluate(() => JSON.parse(localStorage.getItem("dsams-demo-orders") || "[]")[0]);
  expect(order.address).toBeUndefined();
  expect(order.deliveryCharge).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("missing, unknown and corrupt references recover without exposing order details", async ({ page }) => {
  await page.goto("/order-confirmation");
  await expect(page.getByRole("heading", { name: "No demo reference was supplied." })).toBeVisible();
  await page.goto("/order-confirmation/DS-DEMO-MISSING");
  await expect(page.getByRole("heading", { name: "We couldn’t find that local demo." })).toBeVisible();
  await page.evaluate(() => localStorage.setItem("dsams-demo-orders", "not valid json"));
  await page.reload();
  await expect(page.getByRole("heading", { name: "We couldn’t find that local demo." })).toBeVisible();
});
