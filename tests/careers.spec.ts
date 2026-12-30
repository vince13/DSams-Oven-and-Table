import { test, expect, trackSubmissions } from "./helpers";

const DEMO_CAREERS_COPY = [
  /demonstration content/i,
  /website preview/i,
  /recruitment preview/i,
  /hiring preview/i,
  /demonstration application/i,
  /no recruitment backend/i,
  /saved locally/i,
  /DS-JOB-/i,
  /no data is transmitted/i,
  /frontend demonstration/i,
];

test("careers is linked from the footer and lists only published vacancies", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("banner").getByRole("link", { name: /^Careers/ }),
  ).toHaveCount(0);

  const footer = page.getByRole("contentinfo");
  const careersLink = footer.getByRole("link", { name: /^Careers/ });
  await expect(careersLink).toHaveAttribute("href", "/careers");
  await Promise.all([page.waitForURL(/\/careers$/), careersLink.click()]);

  await expect(page).toHaveURL(/\/careers$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Make a living");
  await expect(page.getByText("8 roles shown")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "View role" })).toHaveCount(0);
  const main = page.locator("main");
  for (const pattern of DEMO_CAREERS_COPY) {
    await expect(main.getByText(pattern)).toHaveCount(0);
  }
});

test("unpublished role pages are not public vacancies", async ({ page }) => {
  const response = await page.goto("/careers/baker");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("This vacancy is not open");
  await expect(page.getByRole("combobox", { name: /Role applying for/ })).toHaveCount(0);
});

test("the careers application form is not a local demonstration submit", async ({ page }) => {
  await page.goto("/careers");
  await expect(page.getByRole("button", { name: "Submit demonstration application" })).toHaveCount(0);
  await expect(page.getByText(/dsams-demo-job-applications/)).toHaveCount(0);

  const requests = trackSubmissions(page);
  const stored = await page.evaluate(() => localStorage.getItem("dsams-demo-job-applications"));
  expect(stored).toBeNull();
  expect(requests.filter((url) => url.includes("localStorage"))).toEqual([]);
});

test("the applicant privacy notice is prepared for owner review", async ({ page }) => {
  await page.goto("/careers/privacy");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Applicant privacy notice");
  await expect(page.getByText(/This notice explains how D Sams Oven & Table handles careers applications/i)).toBeVisible();
  await expect(page.getByText(/site repository/i)).toHaveCount(0);
  await expect(page.getByText(/BOMI → Management/i)).toHaveCount(0);
  await expect(page.getByText(/Who is recruiting and why this notice exists/i)).toBeVisible();
  await expect(page.getByText(/Retention and deletion/i)).toBeVisible();
});
