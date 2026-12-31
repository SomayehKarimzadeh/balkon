import { expect, test, type BrowserContext } from "@playwright/test";
const backend = "http://127.0.0.1:3101";
async function signIn(context: BrowserContext) {
  await context.request.post(`${backend}/_test/reset`);
  expect(
    (
      await context.request.post("/api/admin/auth/otp", {
        data: { mobile: "09123456789", password: "fixture-admin-password" },
      })
    ).status(),
  ).toBe(200);
  expect(
    (await context.request.post("/api/admin/auth/login", { data: { code: "48275" } })).status(),
  ).toBe(200);
}

test("admin dashboard and applicant APIs require an active admin and forward only the admin token", async ({
  context,
}) => {
  expect((await context.request.get("/api/admin/dashboard")).status()).toBe(401);
  expect((await context.request.get("/api/admin/building-requests")).status()).toBe(401);
  await signIn(context);
  for (const path of ["/api/admin/dashboard", "/api/admin/building-requests"]) {
    const response = await context.request.get(path);
    expect(response.status()).toBe(200);
    expect(response.headers()["cache-control"]).toContain("no-store");
    expect(await response.text()).not.toContain("fixture-admin-access-token");
  }
  const calls = await (await context.request.get(`${backend}/_test/admin/requests`)).json();
  for (const path of ["/api/v1/admin/dashboard", "/api/v1/admin/building_request"])
    expect(calls.find((call: { path: string }) => call.path === path)).toMatchObject({
      method: "GET",
      authorization: "Bearer fixture-admin-access-token",
    });
  await context.request.post(`${backend}/_test/admin/scenario/not-admin`);
  expect((await context.request.get("/api/admin/dashboard")).status()).toBe(403);
  expect((await context.request.post("/api/admin/building-requests", { data: {} })).status()).toBe(
    405,
  );
});

test("dashboard uses actual counts, separate attention groups and Persian dates in both themes and all widths", async ({
  context,
  page,
}, testInfo) => {
  await signIn(context);
  await page.goto("/admin");
  const summary = page.getByRole("region", { name: "آمار کلی سامانه", exact: true });
  await expect(summary.locator("dd")).toHaveText(["۳", "۳", "۱۵", "۱"]);
  await expect(
    page.getByRole("region", { name: "در انتظار تکمیل اطلاعات", exact: true }),
  ).toContainText("ساختمان آزمون الف");
  await expect(
    page.getByRole("region", { name: "در انتظار تکمیل اطلاعات", exact: true }),
  ).not.toContainText("تاریخ ثبت");
  await expect(
    page.getByRole("region", { name: "ساختمان‌های بدون مدیر", exact: true }).getByRole("listitem"),
  ).toHaveCount(2);
  await expect(
    page.getByRole("region", { name: "ساختمان‌های اخیر", exact: true }).getByRole("listitem"),
  ).toHaveCount(3);
  await expect(
    page.getByRole("region", { name: "ساختمان‌های اخیر", exact: true }),
  ).not.toContainText("2026");
  for (const dark of [false, true]) {
    if (dark) await page.getByRole("button", { name: "فعال کردن حالت تیره" }).click();
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      if (width === 390 || width === 1440)
        await page.screenshot({
          path: testInfo.outputPath(`admin-dashboard-${dark ? "dark" : "light"}-${width}.png`),
          fullPage: true,
          animations: "disabled",
        });
    }
  }
});

test("zero, unavailable, incomplete and failed dashboard responses stay distinct and can be retried", async ({
  context,
  page,
}) => {
  await signIn(context);
  for (const scenario of ["dashboard-empty", "dashboard-unavailable", "dashboard-partial"]) {
    await context.request.post(`${backend}/_test/admin/scenario/${scenario}`);
    await page.goto("/admin");
    if (scenario === "dashboard-empty") {
      await expect(
        page.getByRole("region", { name: "آمار کلی سامانه", exact: true }).locator("dd"),
      ).toHaveText(["۰", "۰", "۰", "۰"]);
    } else if (scenario === "dashboard-unavailable") {
      await expect(page.getByText("آمار کلی در دسترس نیست.", { exact: true })).toBeVisible();
      await expect(page.getByRole("region", { name: "آمار کلی سامانه", exact: true })).toHaveCount(
        0,
      );
    } else
      await expect(
        page.getByRole("region", { name: "ساختمان‌های بدون مدیر", exact: true }),
      ).toContainText("نمایش ۲ مورد از ۱۲ مورد");
  }
  await context.request.post(`${backend}/_test/admin/scenario/dashboard-malformed`);
  expect((await context.request.get("/api/admin/dashboard")).status()).toBe(502);
  await context.request.post(`${backend}/_test/admin/scenario/dashboard-failure`);
  await page.goto("/admin");
  const alert = page.getByRole("alert", { name: "خطای داشبورد ادمین", exact: true });
  await expect(alert).toBeVisible();
  await expect(alert).not.toContainText("Private");
  await expect(page.getByRole("region", { name: "آمار کلی سامانه", exact: true })).toHaveCount(0);
  await context.request.post(`${backend}/_test/admin/scenario/normal`);
  await alert.getByRole("button", { name: "تلاش دوباره", exact: true }).click();
  await expect(page.getByRole("region", { name: "آمار کلی سامانه", exact: true })).toBeVisible();
});

test("applicant list preserves Jalali dates and supports searching", async ({ context, page }) => {
  await signIn(context);
  await page.goto("/admin/building-requests");
  await expect(page.getByText("۲ درخواست دریافت‌شده", { exact: true })).toBeVisible();
  await expect(page.locator("main")).toContainText("۱۲ آذر ۱۴۰۵");
  await expect(page.locator("main")).not.toContainText("وضعیت");
  await page.getByRole("searchbox").fill("متقاضی دوم");
  await expect(page.locator("main")).toContainText("نمایش ۱ مورد از ۲ درخواست");
  await page.getByRole("searchbox").fill("");
});

test("applicant validation, server failures and empty lists never become false successful registrations", async ({
  context,
  page,
}) => {
  await signIn(context);
  await context.request.post(`${backend}/_test/admin/scenario/requests-malformed`);
  expect((await context.request.get("/api/admin/building-requests")).status()).toBe(502);
  await context.request.post(`${backend}/_test/admin/scenario/requests-empty`);
  await page.goto("/admin/building-requests");
  await expect(
    page.getByText("هنوز درخواستی برای ثبت ساختمان وجود ندارد.", { exact: true }),
  ).toBeVisible();
});

test("applicant cards, table and review dialog fit both themes and responsive widths", async ({
  context,
  page,
}, testInfo) => {
  await signIn(context);
  await page.goto("/admin/building-requests");
  await expect(page.getByText("۲ درخواست دریافت‌شده", { exact: true })).toBeVisible();
  for (const dark of [false, true]) {
    if (dark) await page.getByRole("button", { name: "فعال کردن حالت تیره" }).click();
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      if (width === 1440) await expect(page.getByRole("table")).toBeVisible();
      else await expect(page.getByRole("table")).toHaveCount(0);
      await page
        .getByRole("button", { name: width === 1440 ? "بررسی" : "بررسی درخواست", exact: true })
        .first()
        .click();
      const dialog = page.getByRole("dialog", { name: "بررسی درخواست ساختمان", exact: true });
      await expect(dialog).toBeVisible();
      expect(await dialog.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(
        true,
      );
      if (width === 390 || width === 1440)
        await dialog.screenshot({
          path: testInfo.outputPath(`review-${dark ? "dark" : "light"}-${width}.png`),
          animations: "disabled",
        });
      await dialog.getByRole("button", { name: "بستن", exact: true }).click();
    }
  }
});

test("approval passes the selected GET identifier to PATCH only after confirmation, then refreshes actual status", async ({
  context,
  page,
}) => {
  expect(
    (
      await context.request.patch("/api/admin/building-requests/fixture-request-2/status", {
        data: { status: 1 },
      })
    ).status(),
  ).toBe(401);
  await signIn(context);
  expect(
    (
      await context.request.patch("/api/admin/building-requests/fixture-request-2/status", {
        data: { status: 3 },
      })
    ).status(),
  ).toBe(422);
  expect(
    (
      await context.request.patch("/api/admin/building-requests/not-found/status", {
        data: { status: 1 },
      })
    ).status(),
  ).toBe(404);
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/admin/building-requests");
  await page.getByRole("button", { name: "بررسی درخواست", exact: true }).nth(1).click();
  let dialog = page.getByRole("dialog", { name: "بررسی درخواست ساختمان", exact: true });
  await expect(dialog).toContainText("متقاضی دوم");
  await dialog.getByRole("button", { name: "بستن", exact: true }).click();
  let calls = await (await context.request.get(`${backend}/_test/admin/requests`)).json();
  expect(calls.filter((call: { method: string }) => call.method === "PATCH")).toHaveLength(0);
  await page.getByRole("button", { name: "بررسی درخواست", exact: true }).nth(1).click();
  dialog = page.getByRole("dialog", { name: "بررسی درخواست ساختمان", exact: true });
  await dialog.getByRole("button", { name: "تأیید نهایی درخواست", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator("main")).toContainText("درخواست متقاضی با موفقیت تأیید شد.");
  await expect(page.locator("main")).toContainText("تایید شده");
  calls = await (await context.request.get(`${backend}/_test/admin/requests`)).json();
  const patches = calls.filter((call: { method: string }) => call.method === "PATCH");
  expect(patches).toHaveLength(1);
  expect(patches[0]).toMatchObject({
    path: "/api/v1/admin/building_request/fixture-request-2/status",
    body: { status: 1 },
    authorization: "Bearer fixture-admin-access-token",
  });
  await context.request.post(`${backend}/_test/admin/scenario/request-status-forbidden`);
  expect(
    (
      await context.request.patch("/api/admin/building-requests/fixture-request-1/status", {
        data: { status: 1 },
      })
    ).status(),
  ).toBe(403);
});

test("failed approval keeps the dialog and actual request status unchanged", async ({
  context,
  page,
}) => {
  await signIn(context);
  await context.request.post(`${backend}/_test/admin/scenario/request-status-failure`);
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/admin/building-requests");
  await page.getByRole("button", { name: "بررسی درخواست", exact: true }).first().click();
  const dialog = page.getByRole("dialog", { name: "بررسی درخواست ساختمان", exact: true });
  await dialog.getByRole("button", { name: "تأیید نهایی درخواست", exact: true }).click();
  await expect(dialog.getByRole("alert")).toContainText("نتیجه تغییر وضعیت مشخص نشد");
  await expect(dialog).not.toContainText("Private");
  const result = await (await context.request.get("/api/admin/building-requests")).json();
  expect(result.data[0].status).toBeNull();
});
