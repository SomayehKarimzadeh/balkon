import { expect, test } from "@playwright/test";

const backend = "http://127.0.0.1:3101";

test("real navigation displays the animated loader, respects reduced motion and replaces it with the authenticated page", async ({
  context,
  page,
}, testInfo) => {
  await context.request.post(`${backend}/_test/reset`);
  await context.addCookies([
    { name: "balkon_token", value: "test-otp-token", url: "http://127.0.0.1:3100", httpOnly: true },
  ]);
  expect(
    (
      await context.request.post("/api/contexts/select", {
        data: { contextCode: "ctx_test_management" },
      })
    ).ok(),
  ).toBe(true);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await context.request.post(`${backend}/_test/context-delay/10000`);
  await page.goto("/");
  await page.getByRole("link", { name: "رفتن به پنل من", exact: true }).click();
  const loader = page.getByRole("region", { name: "بارگذاری صفحه", exact: true });
  await expect(loader).toBeVisible();
  await expect(loader.getByRole("status")).toContainText("در حال آماده‌سازی");
  const building = loader.locator("svg");
  const transform = await building.evaluate((element) => getComputedStyle(element).transform);
  await expect
    .poll(() => building.evaluate((element) => getComputedStyle(element).transform))
    .not.toBe(transform);
  for (const dark of [false, true]) {
    await page.evaluate(
      (dark) => (document.documentElement.dataset.theme = dark ? "dark" : "light"),
      dark,
    );
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      await expect(loader.getByRole("status")).toBeVisible();
      if (width === 390 || width === 1440)
        await loader.screenshot({
          path: testInfo.outputPath(`loading-${dark ? "dark" : "light"}-${width}.png`),
          animations: "disabled",
        });
    }
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(
    await loader.evaluate(
      (element) =>
        element
          .getAnimations({ subtree: true })
          .filter((animation) => animation.playState === "running").length,
    ),
  ).toBe(0);
  await context.request.post(`${backend}/_test/context-delay/0`);
  await expect(page).toHaveURL(/\/app\/manager$/, { timeout: 15000 });
  await expect(loader).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: "منوی پنل" })).toBeVisible();
});
