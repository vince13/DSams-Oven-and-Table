import { test, expect, capture, trackSubmissions } from "./helpers";

const types = ["custom-cake", "bulk-bread", "catering", "restaurant", "events", "general"];
for (const type of types) {
  test(`local-only enquiry success and reset: ${type}`, async ({ page }, info) => {
    const params = new URLSearchParams({ type, product: "party-jollof-rice", options: JSON.stringify([{ variationName: "Protein", optionName: "Grilled fish" }]) });
    await page.goto(`/enquiries?${params}`);
    await expect(page.getByLabel("Enquiry type *", { exact: true })).toHaveValue(type);
    await expect(page.getByLabel("Product (optional)", { exact: true })).toHaveValue("party-jollof-rice");
    await expect(page.getByLabel("Preferred options (optional)", { exact: true })).toHaveValue("Protein: Grilled fish");
    await page.getByRole("button", { name: "Save demo enquiry" }).click();
    const summary = page.locator("main").getByRole("alert");
    await expect(summary).toContainText("Please check your enquiry");
    await expect(summary).toBeFocused();
    await summary.getByRole("link").first().click();
    await expect(page.getByLabel("Customer name *", { exact: true })).toBeFocused();
    await page.getByLabel("Customer name *", { exact: true }).fill("Fictional QA Guest");
    await page.getByLabel("Phone number *", { exact: true }).fill("+1 202 555 0100");
    await page.getByLabel("Email address (optional)", { exact: true }).fill("guest@example.com");
    await page.getByLabel("Servings / guests", { exact: true }).fill("24");
    await page.getByLabel("Occasion", { exact: true }).fill("Fictional QA gathering");
    await page.getByLabel("Your message *", { exact: true }).fill("Fictional test gathering only; do not prepare food or arrange a booking.");
    await page.getByLabel(/I am using fictitious information/).check();
    const transmissions = trackSubmissions(page);
    await page.getByRole("button", { name: "Save demo enquiry" }).evaluate((button: HTMLButtonElement) => { button.click(); button.click(); });
    await expect(page.getByRole("heading", { name: "A little preview of what’s next." })).toBeVisible();
    await expect(page.getByText("Local-only reference", { exact: true })).toBeVisible();
    const records = await page.evaluate(() => JSON.parse(localStorage.getItem("dsams-demo-enquiries") ?? "[]"));
    expect(records).toHaveLength(1);
    expect(records[0].type).toBe(type);
    expect(records[0].reference).toMatch(/^DS-ENQ-/);
    expect(records[0].message).toContain("Protein: Grilled fish");
    expect(records[0].message).toContain("Party Jollof Rice");
    expect(transmissions).toEqual([]);
    if (type === "custom-cake") await capture(page, info, "enquiry-success");
    await page.getByRole("button", { name: "Start another demo enquiry" }).click();
    await expect(page.getByLabel("Customer name *", { exact: true })).toHaveValue("");
    await expect(page.getByLabel(/I am using fictitious information/)).not.toBeChecked();
    await page.reload();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem("dsams-demo-enquiries") ?? "[]").length)).toBe(1);
  });
}

test("contact form saves locally and invalid query prefills recover", async ({ page }, info) => {
  await page.goto("/contact");
  await expect(page.getByLabel("Enquiry type *", { exact: true })).toHaveValue("general");
  await expect(page.locator('main a[href^="tel:"]')).toHaveCount(1);
  await expect(page.locator('main a[href^="mailto:"]')).toHaveCount(1);
  await expect(page.locator("main iframe")).toHaveCount(0);
  await page.getByLabel("Customer name *", { exact: true }).fill("Contact QA Guest");
  await page.getByLabel("Phone number *", { exact: true }).fill("+1 202 555 0100");
  await page.getByLabel("Your message *", { exact: true }).fill("Fictitious contact form request; no actual contact expected.");
  await page.getByLabel(/I am using fictitious information/).check();
  const requests = trackSubmissions(page);
  await page.getByRole("button", { name: "Save demo enquiry" }).click();
  await expect(page.getByRole("heading", { name: "A little preview of what’s next." })).toBeVisible();
  expect(requests).toEqual([]);
  await capture(page, info, "contact-success");
  await page.goto("/enquiries?type=invalid&product=missing&options=Large");
  await expect(page.getByLabel("Enquiry type *", { exact: true })).toHaveValue("general");
  await expect(page.getByLabel("Product (optional)", { exact: true })).toHaveValue("");
  await expect(page.getByText(/The linked product was not found/)).toBeVisible();
  await expect(page.getByLabel("Preferred options (optional)", { exact: true })).toHaveValue("Large");
});

test("enquiry-only product links prefill the real product and type", async ({ page }) => {
  await page.goto("/products/wedding-and-event-cake");
  await page.getByRole("link", { name: "Enquire about this cake", exact: true }).click();
  await expect(page.getByLabel("Enquiry type *", { exact: true })).toHaveValue("custom-cake");
  await expect(page.getByLabel("Product (optional)", { exact: true })).toHaveValue("wedding-and-event-cake");
});

test("enquiry storage failure preserves entered data", async ({ page }) => {
  await page.goto("/enquiries");
  await page.getByLabel("Customer name *", { exact: true }).fill("Fictional Guest");
  await page.getByLabel("Phone number *", { exact: true }).fill("+1 202 555 0100");
  await page.getByLabel("Your message *", { exact: true }).fill("Fictional storage failure regression test request.");
  await page.getByLabel(/I am using fictitious information/).check();
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException("QA blocked storage", "QuotaExceededError"); }; });
  await page.getByRole("button", { name: "Save demo enquiry" }).click();
  await expect(page.getByRole("heading", { name: "The local demo could not be saved" })).toBeVisible();
  await expect(page.getByLabel("Customer name *", { exact: true })).toHaveValue("Fictional Guest");
});
