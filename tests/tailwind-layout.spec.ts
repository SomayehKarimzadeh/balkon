import { expect, test } from "@playwright/test";

test("manager pages and centered upload dialog keep their responsive layout", async ({
  page,
  context,
  request,
}, testInfo) => {
  await request.post("http://127.0.0.1:3101/_test/reset");
  await request.post("http://127.0.0.1:3101/_test/tier/bronze");
  await context.addCookies([
    { name: "balkon_token", value: "test-otp-token", url: "http://127.0.0.1:3100", httpOnly: true },
  ]);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/login?mode=live");
  await page.getByRole("radio").first().check();
  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(/app\/manager$/);
  const nav = page.getByRole("navigation", { name: "منوی پنل" });
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await nav.getByRole("button", { name: "خانه", exact: true }).click();
    const stats = page.getByRole("region", { name: "واحدهای ساختمان", exact: true });
    await expect(stats).toBeVisible();
    expect(
      await stats
        .locator("dt")
        .first()
        .evaluate((el) => Number.parseFloat(getComputedStyle(el).fontSize)),
    ).toBeGreaterThanOrEqual(14);
    await page.getByRole("button", { name: /اطلاعات ساختمان را یک‌جا وارد کنید/ }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    const box = await dialog.boundingBox();
    expect(box).not.toBeNull();
    expect(Math.abs(box!.x + box!.width / 2 - width / 2)).toBeLessThan(3);
    expect(Math.abs(box!.y + box!.height / 2 - 450)).toBeLessThan(3);
    expect(box!.width).toBeLessThanOrEqual(Math.min(width - 24, 520));
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    for (const name of ["امور مالی", "ساختمان", "درخواست‌ها", "بیشتر"]) {
      await nav.getByRole("button", { name, exact: true }).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    }
    const account = page.getByRole("region", { name: "تنظیمات حساب" });
    await expect(account).toBeVisible();
    await expect(account.getByRole("link", { name: /پروفایل من/ })).toHaveCSS("display", "flex");
    await page.screenshot({
      path: testInfo.outputPath(`manager-more-${width}.png`),
      fullPage: true,
    });
  }
  expect(errors).toEqual([]);
});

test("public navigation follows mobile and desktop breakpoints", async ({ page }) => {
  await page.goto("/");
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.locator(".main-nav")).toHaveCSS("display", width < 801 ? "none" : "flex");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
});
