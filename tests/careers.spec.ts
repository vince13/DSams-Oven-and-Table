import { test, expect, trackSubmissions } from "./helpers";

test("careers is linked from the footer only and lists eight open roles", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("banner").getByRole("link", { name: /^Careers/ }),
  ).toHaveCount(0);

  const footer = page.getByRole("contentinfo");
  const careersLink = footer.getByRole("link", { name: /^Careers/ });
  await expect(careersLink).toHaveAttribute("href", "/careers");
  await expect(careersLink).toContainText("Hiring");
  await careersLink.click();

  await expect(page).toHaveURL(/\/careers$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Make a living");
  await expect(page.getByText("8 roles shown")).toBeVisible();
  await expect(page.getByRole("link", { name: "View role" })).toHaveCount(8);
});

test("careers roles can be filtered and searched, and a role opens its full specification", async ({ page }) => {
  await page.goto("/careers");
  const departments = page.getByRole("group", { name: "Filter roles by department" });
  await departments.getByRole("button", { name: /^Kitchen/ }).click();
  await expect(page.getByText("2 roles shown")).toBeVisible();

  await departments.getByRole("button", { name: /^All roles/ }).click();
  await page.getByRole("searchbox", { name: "Search open roles" }).fill("cleaner");
  await expect(page.getByText("1 role shown")).toBeVisible();

  await page.getByRole("link", { name: "Cleaner", exact: true }).click();
  await expect(page).toHaveURL(/\/careers\/cleaner$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Cleaner");
  await expect(page.getByRole("heading", { name: "Key responsibilities" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "What we're looking for" })).toBeVisible();
  await expect(page.getByText("1 opening", { exact: true }).first()).toBeVisible();
  await expect(page.getByRole("combobox", { name: /Role applying for/ })).toHaveValue("cleaner");
});

test("a demonstration job application validates, saves locally, and transmits nothing", async ({ page }) => {
  await page.goto("/careers/baker");
  await expect(page.getByRole("combobox", { name: /Role applying for/ })).toHaveValue("baker");

  await page.getByRole("button", { name: "Submit demonstration application" }).click();
  await expect(page.getByText("Enter your full name.")).toBeVisible();
  await expect(page.getByLabel(/Full name/)).toBeFocused();

  await page.getByLabel(/Full name/).fill("Demo Applicant");
  await page.getByLabel(/Phone number/).fill("0800 000 0000");
  await page.getByLabel(/Email address/).fill("applicant@example.test");
  await page.getByLabel(/Where are you based/).fill("Demo Town");
  await page.getByLabel(/Relevant experience/).selectOption({ label: "1–2 years" });
  await page.getByLabel(/When can you start/).selectOption({ label: "Immediately" });
  await page
    .getByLabel(/Why would you like to join/)
    .fill("I enjoy careful bakery work and would like to learn the D Sams standard.");
  await page.getByRole("checkbox", { name: /I understand this is a frontend demonstration/ }).check();

  const requests = trackSubmissions(page);
  await page.getByRole("button", { name: "Submit demonstration application" }).click();

  await expect(page.getByRole("heading", { name: /Thank you, Demo/ })).toBeVisible();
  await expect(page.getByText(/^DS-JOB-[A-Z0-9]{6}$/)).toBeVisible();
  await expect(page.getByText(/No application has been sent to D Sams/)).toBeVisible();
  expect(requests).toEqual([]);

  const saved = await page.evaluate(() => {
    const records = JSON.parse(localStorage.getItem("dsams-demo-job-applications") ?? "[]");
    return {
      count: records.length,
      roleSlug: records[0]?.roleSlug,
      fullName: records[0]?.fullName,
      status: records[0]?.status,
    };
  });
  expect(saved).toEqual({
    count: 1,
    roleSlug: "baker",
    fullName: "Demo Applicant",
    status: "demonstration",
  });
});
