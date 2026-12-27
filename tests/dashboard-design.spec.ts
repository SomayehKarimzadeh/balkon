import { expect, test } from "@playwright/test";

const backend = "http://127.0.0.1:3101";
test.beforeEach(async ({ request }) => {
  await request.post(`${backend}/_test/reset`);
  await request.post(`${backend}/_test/tier/bronze`);
  await request.post(`${backend}/_test/dashboard-guide/live`);
});

test("dashboard changes navigation and presentation across mobile and desktop", async ({
  page,
  context,
}, testInfo) => {
  await context.addCookies([
    { name: "balkon_token", value: "test-otp-token", url: "http://127.0.0.1:3100", httpOnly: true },
  ]);
  await page.goto("/login?mode=live");
  await page.getByRole("radio").first().check();
  await page.locator('button[type="submit"]').click();
  const home = page.getByRole("region", { name: "خلاصه خانه مدیر", exact: true });
  await expect(home.getByRole("region", { name: "وضعیت مالی ساختمان", exact: true })).toContainText(
    "۸۲٬۵۰۰٬۰۰۰",
  );
  await expect(home.getByRole("region", { name: "خلاصه مالی خانه" })).toContainText("۳۶٬۰۰۰٬۰۰۰");
  await expect(home.getByRole("region", { name: "نیازمند پیگیری" })).toContainText(
    "چک‌های سررسیدگذشته",
  );
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const nav = await page.getByRole("navigation", { name: "منوی پنل" }).boundingBox();
    expect(nav).not.toBeNull();
    if (width >= 1024) {
      expect(nav!.width).toBe(240);
      expect(nav!.x + nav!.width).toBe(width);
      await expect(home.getByRole("region", { name: "مقایسه گردش پول" })).toBeVisible();
    } else {
      expect(nav!.y + nav!.height).toBe(900);
      await expect(home.getByRole("region", { name: "مقایسه گردش پول" })).toBeHidden();
      await expect(home.getByLabel("نسبت وصول شارژ")).toHaveAttribute("value", "75");
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    if (width === 390 || width === 1440)
      await page.screenshot({
        path: testInfo.outputPath(`dashboard-${width}.png`),
        fullPage: true,
      });
  }
  await home.getByRole("button", { name: "صدور شارژ", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(
    page.getByRole("dialog").getByRole("textbox", { name: "هزینه کل ساختمان" }),
  ).toBeVisible();
});

for (const role of ["management", "resident"]) {
  test(`signed-in ${role} enters the panel from the site root`, async ({ page, context }) => {
    await context.addCookies([
      {
        name: "balkon_token",
        value: "test-otp-token",
        url: "http://127.0.0.1:3100",
        httpOnly: true,
      },
    ]);
    const selected = await page.request.post("/api/contexts/select", {
      data: { contextCode: `ctx_test_${role}` },
    });
    expect(selected.ok()).toBe(true);
    await page.goto("/");
    await expect(page).toHaveURL(
      new RegExp(`/app/${role === "management" ? "manager" : "resident"}$`),
    );
    await page.goto("/login");
    await expect(page).toHaveURL(
      new RegExp(`/app/${role === "management" ? "manager" : "resident"}$`),
    );
  });
}

test("a visitor without a session still sees the public homepage", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL("/");
  await expect(page.locator("#main-content")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "منوی پنل" })).toHaveCount(0);
});
