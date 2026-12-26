import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3184";

export default defineConfig({
  testDir: "./tests/e2e",
  reporter: "list",
  workers: 2,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  use: { baseURL, browserName: "chromium", screenshot: "only-on-failure" },
  webServer: {
    command: "npm run start -- --hostname 127.0.0.1 --port 3184",
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
  },
  projects: [
    { name: "desktop-1440", use: { viewport: { width: 1440, height: 900 } } },
    {
      name: "mobile-390",
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
  ],
});
