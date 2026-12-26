import { test, expect } from "@playwright/test";
test.beforeEach(async ({ context, request }) => {
  await request.post("http://127.0.0.1:3101/_test/reset");
  await context.addCookies([
    { name: "balkon_token", value: "test-otp-token", url: "http://127.0.0.1:3100", httpOnly: true },
  ]);
});
test("server menu and isolated trial operations on a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.request.post("http://127.0.0.1:3101/_test/tier/bronze");
  await page.goto("/login?mode=live");
  await page.getByRole("radio").first().check();
  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(/app\/manager$/);
  const nav = page.getByRole("navigation", { name: "منوی پنل" });
  await expect(nav.getByRole("button")).toHaveCount(5);

  await nav.getByText("امور مالی").click();
  await page.getByLabel("شرح هزینه").fill("تعمیر");
  await page.getByLabel("مبلغ به تومان").fill("۱۰۰۰۰۰");
  await page.getByText("ثبت آزمایشی هزینه").click();
  await expect(page.getByText(/۴۸٬۴۰۰٬۰۰۰/)).toBeVisible();
  await page.getByRole("button", { name: "دریافت", exact: true }).click();
  await page.getByLabel("شرح دریافت").fill("کمک");
  await page.getByLabel("مبلغ به تومان").fill("100,000");
  await page.getByText("ثبت آزمایشی دریافت").click();
  await expect(page.getByText(/۴۸٬۵۰۰٬۰۰۰/)).toBeVisible();
  await page.getByText("محاسبه شارژ آزمایشی").click();
  await page.getByLabel("هزینه کل ساختمان").fill("۱۰۰۰۰۱");
  await page.getByLabel("روش تقسیم").selectOption("area");
  await expect(page.getByText(/جمع سهم‌ها · ۱۰۰٬۰۰۱/)).toBeVisible();
  await nav.getByText("ساختمان", { exact: true }).click();
  await page.getByLabel("نام ساکن یا شماره واحد").fill("۲۴");
  await expect(page.getByText("واحد ۲۴", { exact: true })).toBeVisible();
  await nav.getByText("درخواست‌ها").click();
  await page.getByLabel("ثبت درخواست").fill("تعمیر شیر");
  await page.getByText("ثبت", { exact: true }).click();
  await expect(page.getByText("تعمیر شیر")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await nav.getByText("خانه").click();
  await expect(nav.getByRole("button")).toHaveCount(5);
  await page.reload();
  await expect(nav.getByRole("button")).toHaveCount(5);
});
test("anonymous visitor cannot open panel", async ({ context, page }) => {
  await context.clearCookies();
  await page.goto("/app/manager");
  await expect(page).toHaveURL(/login/);
});

test("resident trial has no manager actions and resets on reload", async ({ page }) => {
  await page.request.post("http://127.0.0.1:3101/_test/tier/bronze");
  await page.goto("/login?mode=live");
  await page.getByRole("radio").last().check();
  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(/app\/resident$/);

  await page.getByText("مشاهده صورت‌حساب").click();
  await expect(page.getByText("صندوق آزمایشی")).toHaveCount(0);
  await page.getByText(/شبیه‌سازی پرداخت/).click();
  await expect(page.getByText("تسویه آزمایشی انجام شد")).toBeVisible();
  await page.reload();

  await expect(page.getByText(/۱٬۸۰۰٬۰۰۰/)).toBeVisible();
});
test("enabled sections use server labels and order, ignore unknown routes, and fit both layouts", async ({
  page,
}) => {
  await page.request.post("http://127.0.0.1:3101/_test/navigation", {
    data: [
      { key: "home", titleFa: "خانه", order: 10, enabled: true },
      { key: "tickets", titleFa: "پیگیری", order: 40, enabled: true },
      {
        key: "finance",
        titleFa: "حساب",
        order: 20,
        icon: "wallet",
        route: "/app/finance",
        children: [],
      },
      { key: "building", titleFa: "ساختمان", order: 30, enabled: false },
      {
        key: "other",
        titleFa: "ناشناخته",
        order: 1,
        enabled: true,
        route: "https://example.invalid",
      },
    ],
  });
  await page.request.post("http://127.0.0.1:3101/_test/tier/bronze");
  await page.goto("/login?mode=live");
  await page.getByRole("radio").first().check();
  await page.locator('button[type="submit"]').click();
  const nav = page.getByRole("navigation", { name: "منوی پنل" });
  await expect(nav.getByRole("button")).toHaveText(["خانه", "حساب", "ساختمان", "پیگیری", "بیشتر"]);
  await expect(nav.getByRole("button", { name: "ساختمان" })).toHaveAttribute(
    "aria-haspopup",
    "dialog",
  );
  await nav.getByText("حساب").click();
  await expect(page.getByText("صندوق آزمایشی")).toBeVisible();
  for (const width of [320, 390, 768, 1366]) {
    await page.setViewportSize({ width, height: 700 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
});
test("manager overview shortcuts, sample notices and live totals fit all sizes", async ({
  page,
}) => {
  await page.request.post("http://127.0.0.1:3101/_test/tier/bronze");
  await page.goto("/login?mode=live");
  await page.getByRole("radio").first().check();
  await page.locator('button[type="submit"]').click();

  const nav = page.getByRole("navigation", { name: "منوی پنل" });
  for (const width of [320, 390, 768, 1024, 1366, 1920]) {
    await page.setViewportSize({ width, height: width < 500 ? 640 : 900 });
    await expect(page.getByText("ثبت دریافت", { exact: true })).toBeInViewport();
    if (process.env.PANEL_SCREENSHOTS && [390, 1366].includes(width)) {
      await page.evaluate(() => document.fonts.ready.then(() => true));
      await page.screenshot({ path: "test-results/overview-" + width + ".png" });
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
  await page.getByRole("button", { name: "فوری · ۲" }).click();
  await expect(page.getByText("سرویس دوره‌ای کولر پشت‌بام")).toHaveCount(0);
  await page.getByRole("button", { name: "همه · ۷" }).click();
  await expect(page.getByText("سرویس دوره‌ای کولر پشت‌بام")).toBeVisible();
  await page.getByText("ثبت دریافت", { exact: true }).click();
  await page.getByLabel("شرح دریافت").fill("کمک");
  await page.getByLabel("مبلغ به تومان").fill("۵۰۰۰۰۰");
  await page.getByText("ثبت آزمایشی دریافت").click();
  await nav.getByText("خانه").click();
  await expect(page.getByText(/۴۹٬۰۰۰٬۰۰۰/)).toBeVisible();
  await page.getByText("محاسبه شارژ", { exact: true }).click();
  await expect(page.getByLabel("هزینه کل ساختمان")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByLabel("یادآوری واحد ۵").click();
  await expect(page.getByRole("dialog")).toContainText("۱٬۸۰۰٬۰۰۰");
  await page.keyboard.press("Escape");
  await page.getByText("اطلاعیه جدید", { exact: true }).click();
  await page.getByLabel("افزودن اطلاعیه").fill("تست آسانسور");
  await page.getByText("ثبت", { exact: true }).click();
  await nav.getByText("خانه").click();
  await expect(page.getByText(/آخرین اطلاعیه · تست آسانسور/)).toBeVisible();
  await page.getByLabel("درخواست‌های فوری").click();
  await page.getByText("بستن درخواست").first().click();
  await nav.getByText("خانه").click();
  await expect(page.getByText("۱ مورد فوری")).toBeVisible();
});

for (const tier of ["inactive", "basic", "limited", "expired"]) {
  test("enforce server locks for " + tier, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    if (tier !== "inactive") await page.request.post("http://127.0.0.1:3101/_test/tier/" + tier);
    await page.goto("/login?mode=live");
    await page.getByRole("radio").first().check();
    await page.locator('button[type="submit"]').click();
    const nav = page.getByRole("navigation", { name: "منوی پنل" });
    await expect(nav.getByRole("button")).toHaveCount(5);
    await expect(nav.getByRole("button", { name: "درخواست‌ها" })).toHaveAttribute(
      "aria-haspopup",
      "dialog",
    );
    await nav.getByText("درخواست‌ها").click();
    const dialog = page.getByRole("dialog", { name: "درخواست‌ها" });
    await expect(dialog.getByText("تعمیر درِ پارکینگ")).toBeVisible();
    await expect(page.getByPlaceholder(/موضوع درخواست/)).toHaveCount(0);
    await dialog.getByText("بستن").click();
    await expect(dialog).toHaveCount(0);
    await expect(page.getByText("شروع نسخهٔ آزمایشی")).toHaveCount(0);
    await expect(page.getByLabel("درخواست‌های فوری")).toHaveCount(0);
    if (tier === "inactive") {
      await expect(nav.getByRole("button", { name: "امور مالی" })).toHaveAttribute(
        "aria-haspopup",
        "dialog",
      );
      await expect(page.getByText("طرح برنزی", { exact: true }).first()).toBeVisible();
      await expect(page.getByText("ثبت هزینه")).toHaveCount(0);
    } else {
      await expect(nav.getByRole("button", { name: "امور مالی" })).not.toHaveAttribute(
        "aria-haspopup",
        "dialog",
      );
      if (tier === "limited") {
        await expect(page.getByRole("button", { name: "ثبت دریافت" })).toBeDisabled();
      } else
        await expect(nav.getByRole("button", { name: "ساختمان" })).not.toHaveAttribute(
          "aria-haspopup",
          "dialog",
        );
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
    await nav.getByText("بیشتر").click();
    await expect(page.getByText("امکانات ساختمان", { exact: true })).toBeVisible();
  });
}

test("refresh confirms an upgrade and removes access after downgrade", async ({ page }) => {
  await page.goto("/login?mode=live");
  await page.getByRole("radio").first().check();
  await page.locator('button[type="submit"]').click();
  const nav = page.getByRole("navigation", { name: "منوی پنل" });
  const tickets = nav.getByRole("button", { name: "درخواست‌ها" });
  await expect(tickets).toHaveAttribute("aria-haspopup", "dialog");
  await page.request.post("http://127.0.0.1:3101/_test/tier/bronze");
  await page.getByRole("button", { name: "بررسی دوبارهٔ اشتراک" }).click();
  await expect(tickets).not.toHaveAttribute("aria-haspopup", "dialog");
  await nav.getByText("بیشتر").click();
  await page.request.post("http://127.0.0.1:3101/_test/tier/basic");
  await page.getByRole("button", { name: "بررسی دوبارهٔ اشتراک" }).click();
  await expect(tickets).toHaveAttribute("aria-haspopup", "dialog");
  await expect(nav.getByRole("button", { name: "امور مالی" })).not.toHaveAttribute(
    "aria-haspopup",
    "dialog",
  );
});

test("financial summary separates balances and period flows", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.request.post("http://127.0.0.1:3101/_test/tier/bronze");
  await page.goto("/login?mode=live");
  await page.getByRole("radio").first().check();
  await page.locator('button[type="submit"]').click();
  const card = page.getByRole("region", { name: "خلاصه مالی" });
  await expect(card).toContainText("۳۰٬۰۰۰٬۰۰۰");
  await card.locator("summary").click();
  await card.locator("[name=fromDate]").fill("2026-10-02");
  await card.locator("[name=toDate]").fill("2026-10-31");
  await card.getByText("نمایش گزارش").click();
  await expect(card).toContainText("2026-10-02 — 2026-10-31");
  await expect(card.getByText("ورودی دوره").locator("..")).toContainText("۱٬۰۰۰٬۰۰۰");
  await expect(card.getByText("ورودی", { exact: true }).locator("..")).toContainText("۳٬۰۰۰٬۰۰۰");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const path = "/api/finance/dashboard/summary?contextCode=ctx_test_management";
  expect((await page.request.get(path + "&fromDate=2026-02-30")).status()).toBe(422);
  expect((await page.request.get(path + "other")).status()).toBe(403);
});

test("manager overview keeps unavailable metrics distinct from zero", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/login?mode=live");
  await page.getByRole("radio").first().check();
  await page.locator('button[type="submit"]').click();
  const stats = page.getByRole("region", { name: "آمار ساختمان" });
  await expect(stats).toContainText("۵۰٪");
  await expect(stats.getByText("درخواست‌های باز").locator("..")).toContainText("امکان‌پذیر نیست");
  await stats.locator("summary").click();
  await expect(stats.getByText("نیازمند بررسی").locator("..")).toContainText("۰");
  await expect(stats.getByText("افراد یکتا بدون خانواده").locator("..")).toContainText("۳");
  await page.request.post("http://127.0.0.1:3101/_test/tier/bronze");
  await page.reload();
  await expect(stats.getByText("درخواست‌های باز").locator("..")).toContainText("۰");
  await expect(stats.getByText("کل واحدها").locator("..")).toContainText("۰");
  await expect(stats.getByText("نرخ اشغال").locator("..")).toContainText("امکان‌پذیر نیست");
  await expect(stats.getByText("اعضای خانواده", { exact: true }).locator("..")).toContainText("۰");
  await page.request.post("http://127.0.0.1:3101/_test/tier/limited");
  await page.reload();
  await expect(page.getByRole("heading", { name: "امروز در ساختمان" })).toBeVisible();
  await expect(stats).toHaveCount(0);
});

test("panel header stays visible while scrolling", async ({ page }) => {
  await page.request.post("http://127.0.0.1:3101/_test/tier/bronze");
  await page.goto("/login?mode=live");
  await page.getByRole("radio").first().check();
  await page.locator('button[type="submit"]').click();
  await page.getByRole("region", { name: "آمار ساختمان" }).locator("summary").click();
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 600 });
    await page.evaluate(() => window.scrollTo({ top: 500, behavior: "instant" }));
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    expect((await page.locator("header:has(#dashboard-context)").boundingBox())?.y).toBe(0);
    await expect(page.locator("#dashboard-context")).toBeInViewport();
  }
});

for (const tier of ["limited", "basic"])
  test("partial finance summary " + tier, async ({ page }) => {
    await page.request.post("http://127.0.0.1:3101/_test/tier/" + tier);
    await page.goto("/login?mode=live");
    await page.getByRole("radio").first().check();
    await page.locator('button[type="submit"]').click();
    const card = page.getByRole("region", { name: "خلاصه مالی" });
    await card.locator("summary").click();
    await expect(card).toContainText("از ابتدا تا 2026-11-03");
    await expect(card.getByText("موجودی کل").locator("..")).toContainText(
      tier === "limited" ? "۰" : "امکان‌پذیر نیست",
    );
    await expect(card.getByText("بدهی واحدها").locator("..")).toContainText(
      tier === "basic" ? "۱۰٬۰۰۰٬۰۰۰" : "امکان‌پذیر نیست",
    );
    await card.locator("[name=fromDate]").fill("2000-01-01");
    await card.getByText("نمایش گزارش").click();
    await expect(card).toContainText("2026-01-01 — 2026-11-03");
  });

test("account balances use effective dates and reset pagination on filter", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.request.post("http://127.0.0.1:3101/_test/tier/bronze");
  await page.goto("/login?mode=live");
  await page.getByRole("radio").first().check();
  await page.locator('button[type="submit"]').click();
  const card = page.getByRole("region", { name: "خلاصه مالی" });
  await card.locator("summary").click();
  await card.locator("[name=fromDate]").fill("2000-01-01");
  await card.getByText("نمایش گزارش").click();
  await expect(card).toContainText("2026-01-01 — 2026-11-03");
  const section = card.getByRole("region", { name: "گردش حساب‌ها" });
  await section.getByRole("button").click();
  await expect(section).toContainText("2026-01-01");
  await section.getByText("بعدی").click();
  await expect(section).toContainText("حساب نمونه 2");
  await section.getByRole("button", { name: "بانک" }).click();
  await expect(section).toContainText("بانک نمونه 1");
  await expect(section.locator("article")).toContainText("۴٬۰۰۰");
  await section.getByRole("button", { name: "صندوق" }).click();
  await expect(section).toContainText("حسابی با این شرایط پیدا نشد");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("enabled building opens without a route, icon or paid details", async ({ page }) => {
  await page.request.post("http://127.0.0.1:3101/_test/navigation", {
    data: [
      {
        key: "building",
        titleFa: "ساختمان",
        icon: null,
        route: null,
        order: 20,
        mode: "MANAGEMENT",
        enabled: true,
        children: [],
      },
    ],
  });
  await page.goto("/login?mode=live");
  await page.getByRole("radio").first().check();
  await page.locator('button[type="submit"]').click();
  const button = page
    .getByRole("navigation", { name: "منوی پنل" })
    .getByRole("button", { name: "ساختمان" });
  await button.click();
  await expect(button).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByText("امکانات ساختمان", { exact: true })).toBeVisible();
  await expect(page.getByLabel("افزودن اطلاعیه")).toHaveCount(0);
});
