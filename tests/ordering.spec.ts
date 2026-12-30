import { test, expect, addJollof, waitForCartQuantity, money, capture, trackSubmissions, demoProducts } from "./helpers";

for (const fulfilment of ["delivery", "collection"] as const) {
  test(`real cross-category cart through ${fulfilment} confirmation and reload`, async ({ page }, info) => {
    await addJollof(page);
    await page.goto("/cakes");
    await page.getByRole("button", { name: "Add Cinnamon Rolls to order", exact: true }).click();
    await waitForCartQuantity(page, 3);
    await page.goto("/bread");
    // A no-variation bread bundle verifies quick-add from a second catalogue.
    await page.getByRole("button", { name: "Add Weekend Bread Box to order", exact: true }).click();
    await waitForCartQuantity(page, 4);
    await page.goto("/cart");
    await expect(page.getByRole("article")).toHaveCount(3);
    const rice = page.getByRole("article", { name: "Party Jollof Rice", exact: true });
    await expect(rice).toContainText("Protein: Grilled fish");
    await expect(rice).toContainText("Portion: Large");
    await expect(rice).toContainText(`${money(1_000_000)} each`);
    await expect(rice).toContainText(money(2_000_000));
    await rice.getByRole("button", { name: "Increase quantity" }).click();
    await expect(rice.locator("output")).toHaveText("3");
    await page.reload();
    await expect(rice.locator("output")).toHaveText("3");
    await rice.getByRole("button", { name: "Decrease quantity" }).click();
    await page.getByRole("button", { name: "Remove Cinnamon Rolls" }).click();
    await expect(page.getByRole("article")).toHaveCount(2);
    await expect(page.getByRole("article", { name: "Cinnamon Rolls", exact: true })).toHaveCount(0);
    const subtotal = 3_100_000; // 2 × 10,000 rice + 11,000 bread box, in kobo.
    await expect(page.locator("dl").filter({ hasText: "Subtotal" })).toContainText(money(subtotal));
    await capture(page, info, `${fulfilment}-cart`);
    await page.getByRole("link", { name: "Continue to guest checkout" }).click();
    await page.getByRole("button", { name: "Review demo order" }).click();
    const summary = page.locator("main").getByRole("alert");
    await expect(summary).toContainText("A few things need your attention");
    await expect(summary).toBeFocused();
    await summary.getByRole("link", { name: /fictitious guest name/ }).click();
    await expect(page.getByLabel("Fictitious guest name", { exact: true })).toBeFocused();
    await page.getByRole("button", { name: "Use fictitious sample details" }).click();
    const charge = fulfilment === "delivery" ? 250_000 : 0;
    if (fulfilment === "delivery") {
      await page.getByRole("radio", { name: /Local delivery/ }).check();
      await page.getByLabel("Street address", { exact: true }).fill("");
      await page.getByRole("button", { name: "Review demo order" }).click();
      await expect(page.locator("main").getByRole("alert")).toContainText(/address/i);
      await page.getByLabel("Street address", { exact: true }).fill("12 Example Lane");
    }
    await page.getByLabel("Order notes").fill("Fictional QA order; no actual preparation requested.");
    const totals = page.locator("aside").filter({ has: page.getByRole("heading", { name: "On your table" }) }).locator("dl");
    await expect(totals).toContainText(money(subtotal + charge));
    await expect(totals).toContainText(fulfilment === "delivery" ? money(charge) : "Free");
    await capture(page, info, `${fulfilment}-checkout`);
    await page.getByRole("button", { name: "Review demo order" }).click();
    await expect(page.getByRole("heading", { name: "Your demo, at a glance." })).toBeVisible();
    await expect(page.getByText("12 Example Lane", { exact: true })).toHaveCount(fulfilment === "delivery" ? 1 : 0);
    await capture(page, info, `${fulfilment}-review`);
    const transmissions = trackSubmissions(page);
    await page.getByRole("button", { name: "Create local demo order" }).click();
    await expect(page.locator("main").getByRole("alert")).toContainText("Confirm that all details are fictitious");
    expect(await page.evaluate(() => localStorage.getItem("dsams-demo-orders"))).toBeNull();
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Create local demo order" }).evaluate((button: HTMLButtonElement) => { button.click(); button.click(); });
    await expect(page).toHaveURL(/\/order-confirmation\/DS-DEMO-/);
    await expect(page.getByText("Local demo saved", { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByText("guest@example.test", { exact: true })).toBeVisible();
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("dsams-demo-orders") ?? "[]").length)).toBe(1);
    const order = await page.evaluate(() => JSON.parse(localStorage.getItem("dsams-demo-orders") ?? "[]")[0]);
    expect(order.items).toHaveLength(2);
    expect(order.subtotal).toBe(subtotal);
    expect(order.deliveryCharge).toBe(charge);
    expect(order.total).toBe(subtotal + charge);
    expect(order.fulfilment).toBe(fulfilment);
    if (fulfilment === "collection") expect(order.address).toBeUndefined();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem("dsams-demo-cart-items") ?? "[]"))).toEqual([]);
    expect(transmissions).toEqual([]);
    await capture(page, info, `${fulfilment}-confirmation`);
  });
}

test("same product and options merge; different options remain separate; remove all", async ({ page }) => {
  await addJollof(page, 1);
  await page.getByRole("button", { name: /^Add to order ·/ }).click();
  await waitForCartQuantity(page, 2);
  await page.getByRole("radio", { name: /Regular/ }).check();
  await expect(page.getByRole("radio", { name: /Regular/ })).toBeChecked();
  await page.getByRole("button", { name: /^Add to order ·/ }).click();
  await waitForCartQuantity(page, 3);
  await page.goto("/cart");
  const rows = page.getByRole("article", { name: "Party Jollof Rice", exact: true });
  await expect(rows).toHaveCount(2);
  await expect(rows.filter({ hasText: "Portion: Large" }).locator("output")).toHaveText("2");
  await expect(rows.filter({ hasText: "Portion: Regular" }).locator("output")).toHaveText("1");
  await page.getByRole("button", { name: "Remove Party Jollof Rice", exact: true }).first().click();
  await page.getByRole("button", { name: "Remove Party Jollof Rice", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Something delicious belongs here." })).toBeVisible();
  await page.goto("/checkout");
  await expect(page.getByRole("heading", { name: "Something delicious belongs here." })).toBeVisible();
});

test("multiple cake variations and quantity calculate exact price", async ({ page }, info) => {
  await page.goto("/products/vanilla-celebration-cake");
  await page.getByRole("radio", { name: /8 inch/ }).check();
  await page.getByRole("radio", { name: /Chocolate/ }).check();
  await page.getByRole("button", { name: "Increase quantity" }).click();
  // 45,000 + 15,000 + 3,000 = 63,000 per cake; two = 126,000.
  await expect(page.getByRole("button", { name: `Add to order · ${money(12_600_000)}`, exact: true })).toBeEnabled();
  await page.getByRole("button", { name: /^Add to order ·/ }).click();
  await page.goto("/cart");
  const cake = page.getByRole("article", { name: demoProducts.find((product) => product.slug === "vanilla-celebration-cake")!.name, exact: true });
  await expect(cake).toContainText("Size: 8 inch");
  await expect(cake).toContainText("Flavour: Chocolate");
  await expect(cake).toContainText(`${money(6_300_000)} each`);
  await expect(cake).toContainText(money(12_600_000));
  await capture(page, info, "cake-options-cart");
});
