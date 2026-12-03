import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: ".",
  testMatch: ["ordering.spec.ts", "checkout-validation.spec.ts"],
  outputDir: "./test-results",
  fullyParallel: false,
  workers: 1,
  timeout: 45_000,
  expect: { timeout: 15_000 },
  reporter: "list",
  use: {
    baseURL: "http://localhost:3012",
    viewport: { width: 1280, height: 900 },
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE },
  },
  webServer: process.env.CHECKOUT_UNIT_ONLY ? undefined : {
    command: "npm run dev -- --hostname 127.0.0.1 --port 3012",
    cwd: "../../..",
    port: 3012,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
