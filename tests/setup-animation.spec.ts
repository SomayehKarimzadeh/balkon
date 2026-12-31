import { expect, test, type BrowserContext } from "@playwright/test";

async function selectManager(context: BrowserContext) {
  await context.request.post("http://127.0.0.1:3101/_test/reset");
  await context.request.post("http://127.0.0.1:3101/_test/tier/bronze");
  await context.addCookies([
    { name: "balkon_token", value: "test-otp-token", url: "http://127.0.0.1:3100", httpOnly: true },
  ]);
  await context.request.post("/api/contexts/select", {
    data: { contextCode: "ctx_test_management" },
  });
}

test("the compact setup card autoplays without a playback control", async ({ context, page }) => {
  await selectManager(context);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/app/manager");
  const card = page.getByRole("region", { name: "دسترسی سریع", exact: true });
  const file = card.locator('[data-part="file"]');
  await expect(card.getByRole("button")).toHaveCount(1);
  await expect(card.getByRole("button", { name: /شروع راه‌اندازی/ })).toBeVisible();
  await expect(page.getByText("امروز در ساختمان", { exact: true })).toHaveCount(0);
  const firstPosition = await file.evaluate((element) => getComputedStyle(element).transform);
  await expect
    .poll(() => file.evaluate((element) => getComputedStyle(element).transform))
    .not.toBe(firstPosition);

  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
    const cardBounds = (await card.boundingBox())!;
    expect(cardBounds.height).toBeLessThan(width < 1024 ? 380 : 200);
    const illustrationBounds = (await card.locator("svg").first().boundingBox())!;
    const headingBounds = (await card
      .getByRole("heading", { name: "از اینجا شروع کنید" })
      .boundingBox())!;
    expect(illustrationBounds.x).toBeGreaterThan(headingBounds.x + headingBounds.width);
    if (width < 640) {
      const steps = card.getByRole("list", { name: "مراحل راه‌اندازی" }).getByRole("listitem");
      const firstStep = (await steps.nth(0).boundingBox())!;
      const secondStep = (await steps.nth(1).boundingBox())!;
      const thirdStep = (await steps.nth(2).boundingBox())!;
      expect(secondStep.y).toBeGreaterThanOrEqual(firstStep.y + firstStep.height);
      expect(thirdStep.y).toBeGreaterThanOrEqual(secondStep.y + secondStep.height);
    }
    const expenseBounds = (await page
      .getByRole("button", { name: "ثبت هزینه", exact: true })
      .boundingBox())!;
    expect(expenseBounds.y).toBeGreaterThanOrEqual(cardBounds.y + cardBounds.height);
  }
});

test("default animation continues moving beyond its first cycle", async ({ context, page }) => {
  await selectManager(context);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/app/manager");
  const card = page.getByRole("region", { name: "دسترسی سریع", exact: true });
  const file = card.locator('[data-part="file"]');
  await expect(card.getByRole("button", { name: /شروع راه‌اندازی/ })).toBeVisible();
  await expect
    .poll(() => file.evaluate((element) => Number(element.getAnimations()[0]?.currentTime ?? 0)), {
      timeout: 10000,
    })
    .toBeGreaterThan(6000);
  const firstPosition = await file.evaluate((element) => getComputedStyle(element).transform);
  await expect
    .poll(() => file.evaluate((element) => getComputedStyle(element).transform))
    .not.toBe(firstPosition);
  const scene = card.locator("svg").first();
  const firstRotation = await scene.evaluate((element) => getComputedStyle(element).transform);
  await expect
    .poll(() => scene.evaluate((element) => getComputedStyle(element).transform))
    .not.toBe(firstRotation);
});
