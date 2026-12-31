import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: "http://127.0.0.1:3100",
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    serviceWorkers: "allow",
    trace: "retain-on-failure",
  },
  webServer: [
    {
      command: "node tests/fixtures/otp-backend.mjs",
      url: "http://127.0.0.1:3101/health",
      reuseExistingServer: false,
      timeout: 30_000,
    },
    {
      command: "node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3100",
      url: "http://127.0.0.1:3100",
      reuseExistingServer: false,
      env: {
        API_BASE_URL: "http://127.0.0.1:3101",
        DEMO_LOGIN_ENABLED: "true",
        ADMIN_SESSION_SECRET: Buffer.alloc(32, 1).toString("base64"),
      },
      timeout: 30_000,
    },
  ],
});
