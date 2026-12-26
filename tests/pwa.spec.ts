import { test, expect, chromium, type Page } from "@playwright/test";

async function waitForWorker(page: Page) {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
}

test("manifest, icons and browser installability are valid", async ({
  page,
  request,
}, testInfo) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await waitForWorker(page);
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
    "href",
    "/manifest.webmanifest",
  );
  const response = await request.get("/manifest.webmanifest");
  expect(response.ok()).toBe(true);
  const manifest = await response.json();
  expect(manifest).toMatchObject({
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    lang: "fa",
    dir: "rtl",
  });
  expect(manifest.icons.some((icon: { purpose: string }) => icon.purpose === "maskable")).toBe(
    true,
  );
  for (const icon of manifest.icons) {
    const iconResponse = await request.get(icon.src);
    expect(iconResponse.ok()).toBe(true);
    const png = await iconResponse.body();
    expect(png.subarray(1, 4).toString()).toBe("PNG");
    const [width, height] = icon.sizes.split("x").map(Number);
    expect(png.readUInt32BE(16)).toBe(width);
    expect(png.readUInt32BE(20)).toBe(height);
  }
  const apple = await request.get("/icons/apple-touch-icon.png");
  expect((await apple.body()).readUInt32BE(16)).toBe(180);
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute(
    "href",
    "/icons/apple-touch-icon.png",
  );
  const worker = await request.get("/sw.js");
  expect(worker.headers()["cache-control"]).toContain("no-store");
  // The regular test fixture is incognito, where Chrome deliberately blocks installs.
  // Use an isolated persistent test profile to check the real installation criteria.
  const installContext = await chromium.launchPersistentContext(testInfo.outputPath("profile"), {
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    headless: true,
  });
  try {
    const installPage = await installContext.newPage();
    await installPage.goto("http://127.0.0.1:3100/", { waitUntil: "domcontentloaded" });
    await waitForWorker(installPage);
    const cdp = await installContext.newCDPSession(installPage);
    const appManifest = await cdp.send("Page.getAppManifest");
    expect(appManifest.errors).toEqual([]);
    const installability = await cdp.send("Page.getInstallabilityErrors");
    expect(installability.installabilityErrors).toEqual([]);
    await cdp.detach();
  } finally {
    await installContext.close();
  }
});

test("offline reload shows a self-contained fallback and reconnect restores the requested page", async ({
  page,
  context,
}, testInfo) => {
  const browserErrors: string[] = [];
  page.on("pageerror", (error) => browserErrors.push(error.message));
  await page.goto("/login", { waitUntil: "domcontentloaded" });
  await waitForWorker(page);
  await page.getByLabel("شماره موبایل", { exact: true }).fill("09123456789");
  await context.setOffline(true);
  await expect(page.getByRole("status").filter({ hasText: "اتصال اینترنت قطع است" })).toBeVisible();
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("اتصال به اینترنت برقرار نیست.");
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.locator("input")).toHaveCount(0);
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: testInfo.outputPath("offline-mobile.png"), fullPage: true });
  // Inspect actual browser storage after visiting a login form: only public fallback HTML is saved.
  const cachedUrls = await page.evaluate(async () => {
    const urls: string[] = [];
    for (const name of await caches.keys()) {
      for (const request of await (await caches.open(name)).keys())
        urls.push(new URL(request.url).pathname);
    }
    return urls;
  });
  expect(cachedUrls).toEqual(["/offline.html"]);
  expect(
    await page.evaluate(async () => {
      try {
        await fetch("/api/pwa-network-check");
        return false;
      } catch {
        return true;
      }
    }),
  ).toBe(true);
  await context.setOffline(false);
  await page.getByRole("button", { name: "تلاش دوباره" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("به بالکن خوش آمدید");
  await expect(page.getByLabel("شماره موبایل", { exact: true })).toHaveValue("");
  expect(browserErrors).toEqual([]);
});

test("install guide fits all layouts, supports keyboard and handles a deferred native prompt", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const trigger = page.getByRole("button", { name: "نصب بالکن", exact: true });
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await trigger.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    const box = await page.getByRole("dialog").boundingBox();
    expect(box!.width).toBeLessThan(width);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).not.toBeVisible();
    await expect(trigger).toBeFocused();
  }
  // Simulate only the browser event; do not install anything on the user's computer.
  await page.evaluate(() => {
    const event = new Event("beforeinstallprompt", { cancelable: true });
    Object.defineProperty(event, "prompt", {
      value: async () => {
        document.documentElement.dataset.promptRequested = "true";
      },
    });
    Object.defineProperty(event, "userChoice", {
      value: Promise.resolve({ outcome: "dismissed" }),
    });
    window.dispatchEvent(event);
  });
  await trigger.click();
  await page.getByRole("button", { name: "نصب روی دستگاه", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-prompt-requested", "true");
  await expect(page.getByRole("dialog").getByRole("status")).toContainText("نصب انجام نشد");
  await page.getByRole("button", { name: "بستن راهنمای نصب" }).click();
  await page.evaluate(() => window.dispatchEvent(new Event("appinstalled")));
  await expect(trigger).toHaveCount(0);
});

test("iPhone gets manual Safari instructions instead of a native prompt", async ({ browser }) => {
  const context = await browser.newContext({
    baseURL: "http://127.0.0.1:3100",
    viewport: { width: 390, height: 844 },
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1",
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "نصب بالکن", exact: true }).click();
    await expect(page.getByRole("dialog")).toContainText("Safari");
    await expect(page.getByRole("dialog")).toContainText("Add to Home Screen");
    await expect(page.getByRole("button", { name: "نصب روی دستگاه", exact: true })).toHaveCount(0);
  } finally {
    await context.close();
  }
});
