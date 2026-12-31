import { defineConfig, devices } from "@playwright/test";

// Point the same tests at a deployed site with E2E_BASE_URL.
const deployed = process.env.E2E_BASE_URL;
const baseURL = deployed ?? "http://localhost:3200";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 4,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: { baseURL, channel: "chrome", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel: "chrome" } },
    { name: "mobile", use: { ...devices["Pixel 7"], channel: "chrome" } },
  ],
  webServer: deployed
    ? undefined
    : { command: "npx next start -p 3200", url: baseURL, reuseExistingServer: false },
});
