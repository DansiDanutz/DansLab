import { defineConfig, devices } from "@playwright/test";

const PORT = 4399;
// The same build, but no other server answers it: see tests/e2e/helpers/no-network.mjs.
const OUTAGE_PORT = 4398;
const OUTAGE_SPECS = /outage\.spec\.ts/;

// Made up for the tests; the real values exist only in the deployment.
const AUDIT_ENV = {
  AUDIT_USER: "tester",
  AUDIT_PASS: "made-up-password",
  AUDIT_DATA: JSON.stringify({ updated: "2026-01-02", projects: [{ name: "Sample project", path: "/sample", verdict: "go" }] }),
};

// Checks the production build in the Chrome that is already installed (CI runners have one),
// so no browser is downloaded. Run `npm run build` first.
export default defineConfig({
  testDir: "tests/e2e",
  testMatch: "*.spec.ts",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: { baseURL: `http://127.0.0.1:${PORT}`, channel: "chrome", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", testIgnore: OUTAGE_SPECS, use: { viewport: { width: 1440, height: 900 } } },
    { name: "phone", testIgnore: OUTAGE_SPECS, use: { ...devices["Pixel 7"], channel: "chrome", viewport: { width: 360, height: 780 } } },
    { name: "outage", testMatch: OUTAGE_SPECS, use: { baseURL: `http://127.0.0.1:${OUTAGE_PORT}`, viewport: { width: 1440, height: 900 } } },
  ],
  webServer: [
    {
      command: `npm run start -- -p ${PORT} -H 127.0.0.1`,
      url: `http://127.0.0.1:${PORT}/robots.txt`,
      reuseExistingServer: false,
      env: AUDIT_ENV,
    },
    {
      command: `npm run start -- -p ${OUTAGE_PORT} -H 127.0.0.1`,
      url: `http://127.0.0.1:${OUTAGE_PORT}/robots.txt`,
      reuseExistingServer: false,
      env: { NODE_OPTIONS: "--import=./tests/e2e/helpers/no-network.mjs" },
    },
  ],
});
