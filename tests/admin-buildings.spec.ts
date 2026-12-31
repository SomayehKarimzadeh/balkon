import { expect, test, type BrowserContext } from "@playwright/test";
import { gregorianDateToPersian } from "../src/lib/persian-date";
const backend = "http://127.0.0.1:3101";
const buildingId = "10000000-0000-4000-8000-000000000001";
const otherId = "10000000-0000-4000-8000-000000000002";
const bronzeId = "20000000-0000-4000-8000-000000000002";
const subscriptionId = "30000000-0000-4000-8000-000000000001";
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
async function calls(context: BrowserContext) {
  return (await (await context.request.get(`${backend}/_test/admin/requests`)).json()) as {
    path: string;
    method: string;
    body: Record<string, unknown> | null;
    authorization: string | null;
  }[];
}

test("building management and subscriptions use the admin session, selected identifiers and no-store responses", async ({
  context,
}) => {
  for (const path of [
    "/api/admin/buildings",
    `/api/admin/buildings/${buildingId}`,
    `/api/admin/buildings/${buildingId}/subscriptions`,
  ])
    expect((await context.request.get(path)).status()).toBe(401);
  expect((await context.request.post(`/api/admin/buildings/${buildingId}/suspend`)).status()).toBe(
    401,
  );
  await context.addCookies([
    { name: "balkon_token", value: "test-otp-token", url: "http://127.0.0.1:3100", httpOnly: true },
  ]);
  expect((await context.request.get("/api/admin/buildings")).status()).toBe(401);
  await signIn(context);
  for (const path of [
    "/api/admin/buildings",
    `/api/admin/buildings/${buildingId}`,
    `/api/admin/buildings/${buildingId}/subscriptions`,
  ]) {
    const response = await context.request.get(path);
    expect(response.status()).toBe(200);
    expect(response.headers()["cache-control"]).toContain("no-store");
    expect(await response.text()).not.toContain("fixture-admin-access-token");
  }
  const outgoing = (await calls(context)).filter((call) =>
    call.path.startsWith("/api/v1/admin/buildings"),
  );
  expect(outgoing).toHaveLength(3);
  expect(
    outgoing.every(
      (call) => call.authorization === "Bearer fixture-admin-access-token" && call.body === null,
    ),
  ).toBe(true);
  await context.request.post(`${backend}/_test/admin/scenario/buildings-forbidden`);
  expect((await context.request.get("/api/admin/buildings")).status()).toBe(403);
  await context.request.post(`${backend}/_test/admin/scenario/not-admin`);
  expect((await context.request.get("/api/admin/buildings")).status()).toBe(403);
});

test("building filters normalize Persian digits and dates, preserve false filters and page on the server", async ({
  context,
  page,
}) => {
  await signIn(context);
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/admin/buildings");
  await expect(page.getByText("۲ ساختمان در این صفحه", { exact: true })).toBeVisible();
  const form = page.getByRole("form", { name: "فیلتر ساختمان‌ها" });
  await form.getByLabel("تعداد در هر صفحه", { exact: true }).selectOption({ label: "۱۵" });
  await form.locator("summary").click();
  await form.getByLabel("وضعیت مدیر", { exact: true }).selectOption("0");
  await form.getByLabel("سال ساخت از (شمسی)", { exact: true }).fill("۱۴۰۰");
  await form.getByLabel("سال ساخت تا (شمسی)", { exact: true }).fill("۱۴۰۵");
  await form.getByLabel("ثبت ساختمان از تاریخ (شمسی)", { exact: true }).fill("۱۴۰۴/۱۰/۱۱");
  await form.getByLabel("ثبت ساختمان تا تاریخ (شمسی)", { exact: true }).fill("۱۴۰۵/۱۰/۱۰");
  await form.getByRole("button", { name: "جست‌وجو", exact: true }).click();
  await expect(page.getByText("۲ ساختمان در این صفحه", { exact: true })).toBeVisible();
  await expect
    .poll(
      async () =>
        (await calls(context)).filter((call) => call.path.includes("has_manager=0")).length,
    )
    .toBeGreaterThan(0);
  const filtered = (await calls(context)).find((call) => call.path.includes("has_manager=0"))!;
  const query = new URL(filtered.path, "http://fixture.test").searchParams;
  expect(Object.fromEntries(query)).toMatchObject({
    has_manager: "0",
    construction_year_from: "1400",
    construction_year_to: "1405",
    created_from: "2026-01-01",
    created_to: "2026-12-31",
    page: "1",
    per_page: "15",
  });
  await form.getByRole("button", { name: "پاک‌کردن فیلترها", exact: true }).click();
  await page
    .getByRole("navigation", { name: "صفحه‌بندی ساختمان‌ها" })
    .getByRole("button", { name: "بررسی صفحه بعد", exact: true })
    .click();
  await expect(
    page.getByText("این صفحه ساختمانی ندارد؛ به صفحه قبل برگردید.", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "صفحه قبل", exact: true }).click();
  await expect(page.getByText("۲ ساختمان در این صفحه", { exact: true })).toBeVisible();
  expect((await context.request.get("/api/admin/buildings?created_from=1405-01-01")).status()).toBe(
    422,
  );
  for (const query of [
    "per_page=101",
    "type=5",
    "page=0",
    "sort_by=unsafe",
    "construction_year_from=1405&construction_year_to=1400",
    "page=1&page=2",
  ])
    expect((await context.request.get(`/api/admin/buildings?${query}`)).status()).toBe(422);
});

test("building creation validates input, sends no generated code and opens its returned identifier", async ({
  context,
  page,
}) => {
  await signIn(context);
  expect(
    (
      await context.request.post("/api/admin/buildings", {
        headers: { Origin: "https://elsewhere.example" },
        data: {},
      })
    ).status(),
  ).toBe(403);
  expect(
    (
      await context.request.post("/api/admin/buildings", {
        data: { name: "آزمون", nameEn: "test", phone: "02188776655", code: "fake" },
      })
    ).status(),
  ).toBe(422);
  await page.goto("/admin/buildings");
  await page.getByRole("button", { name: "ثبت ساختمان", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "ثبت ساختمان", exact: true });
  await dialog.getByLabel("نام ساختمان", { exact: true }).fill("ساختمان جدید آزمون");
  await dialog
    .getByLabel("نام انگلیسی ساختمان (یکتا)", { exact: true })
    .fill("fixture-new-building");
  await dialog.getByLabel("تلفن تماس", { exact: true }).fill("۰۲۱۸۸۷۷۶۶۵۵");
  await dialog.getByLabel("نوع ساختمان", { exact: true }).selectOption("2");
  await dialog.getByLabel("شهر (اختیاری)", { exact: true }).fill("یزد");
  await dialog.getByLabel("نشانی ساختمان (اختیاری)", { exact: true }).fill("نشانی جدید آزمون");
  await dialog.getByRole("button", { name: "ثبت ساختمان", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/buildings\/10000000-0000-4000-8000-000000000003$/);
  await expect(
    page.getByRole("heading", { name: "ساختمان جدید آزمون", exact: true }),
  ).toBeVisible();
  const posts = (await calls(context)).filter(
    (call) => call.path === "/api/v1/admin/buildings" && call.method === "POST",
  );
  expect(posts).toHaveLength(1);
  expect(posts[0].body).toEqual({
    name: "ساختمان جدید آزمون",
    nameEn: "fixture-new-building",
    phone: "02188776655",
    type: 2,
    city: "یزد",
    address: "نشانی جدید آزمون",
  });
});

test("assigning a selected plan sends Gregorian local date-time, shows conflicts, and reloads the actual history", async ({
  context,
  page,
}) => {
  await signIn(context);
  await page.goto(`/admin/buildings/${buildingId}`);
  await expect(page.getByRole("heading", { name: "ساختمان آزمون الف", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "تخصیص پلن", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "تخصیص پلن به ساختمان", exact: true });
  await dialog.getByLabel("پلن اشتراک", { exact: true }).selectOption(bronzeId);
  await dialog.getByLabel("تاریخ شروع (شمسی)", { exact: true }).fill("");
  await dialog.getByRole("button", { name: "ثبت اشتراک", exact: true }).click();
  expect(
    await dialog
      .getByLabel("تاریخ شروع (شمسی)", { exact: true })
      .evaluate((input) => (input as HTMLInputElement).validity.valid),
  ).toBe(false);
  await dialog.getByLabel("تاریخ شروع (شمسی)", { exact: true }).fill("۱۴۰۵/۱۱/۱۲");
  await expect
    .poll(() =>
      dialog
        .getByLabel("تاریخ شروع (شمسی)", { exact: true })
        .evaluate((input) => (input as HTMLInputElement).validity.valid),
    )
    .toBe(true);
  await dialog.getByLabel("ساعت شروع (تهران)", { exact: true }).fill("00:00:00");
  await dialog.getByLabel("یادداشت (اختیاری)", { exact: true }).fill("اشتراک آینده آزمون");
  await context.request.post(`${backend}/_test/admin/scenario/subscription-conflict`);
  await dialog.getByRole("button", { name: "ثبت اشتراک", exact: true }).click();
  await expect(dialog.getByRole("alert")).toContainText("هم‌پوشانی");
  await expect(dialog.getByLabel("یادداشت (اختیاری)", { exact: true })).toHaveValue(
    "اشتراک آینده آزمون",
  );
  await context.request.post(`${backend}/_test/admin/scenario/normal`);
  await dialog.getByRole("button", { name: "ثبت اشتراک", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  const history = page.getByRole("region", { name: "اشتراک‌های ساختمان", exact: true });
  await expect(history.getByRole("article", { name: "اشتراک برنزی", exact: true })).toContainText(
    "زمان‌بندی‌شده",
  );
  await expect(history).toContainText("بدون تاریخ پایان");
  const posts = (await calls(context)).filter(
    (call) =>
      call.path === `/api/v1/admin/buildings/${buildingId}/subscriptions` && call.method === "POST",
  );
  expect(posts).toHaveLength(2);
  expect(posts[1].body).toEqual({
    planId: bronzeId,
    startedAt: "2027-02-01 00:00:00",
    expiresAt: null,
    notes: "اشتراک آینده آزمون",
  });
  const scheduled = history.getByRole("article", { name: "اشتراک برنزی", exact: true });
  await scheduled.getByRole("button", { name: "ویرایش اشتراک", exact: true }).click();
  const edit = page.getByRole("dialog", { name: "ویرایش اشتراک ساختمان", exact: true });
  await expect(edit.getByLabel("پلن اشتراک", { exact: true })).toHaveValue(bronzeId);
  await expect(edit.getByLabel("تاریخ شروع (شمسی)", { exact: true })).toHaveValue("۱۴۰۵/۱۱/۱۲");
  await edit.getByLabel("یادداشت (اختیاری)", { exact: true }).fill("یادداشت اصلاح‌شده");
  await edit.getByRole("button", { name: "ذخیره تغییرات", exact: true }).click();
  await expect(edit).toHaveCount(0);
  await expect(scheduled).toContainText("یادداشت اصلاح‌شده");
  const patch = (await calls(context)).find(
    (call) => call.method === "PATCH" && call.path.includes("/subscriptions/"),
  );
  expect(patch?.body).toEqual({ notes: "یادداشت اصلاح‌شده" });
});

test("active subscription editing preserves its start and plan, validates boundaries and confirms cancellation", async ({
  context,
  page,
}) => {
  await signIn(context);
  await page.goto(`/admin/buildings/${buildingId}`);
  const history = page.getByRole("region", { name: "اشتراک‌های ساختمان", exact: true });
  await history.getByRole("button", { name: "ویرایش اشتراک", exact: true }).click();
  const edit = page.getByRole("dialog", { name: "ویرایش اشتراک ساختمان", exact: true });
  await expect(edit.getByLabel("پلن اشتراک", { exact: true })).toHaveCount(0);
  await expect(edit.getByLabel("تاریخ شروع (شمسی)", { exact: true })).toHaveCount(0);
  await edit
    .getByLabel("تاریخ پایان دسترسی (شمسی)", { exact: true })
    .fill(gregorianDateToPersian("2027-02-28"));
  await edit.getByRole("button", { name: "ذخیره تغییرات", exact: true }).click();
  await expect(edit).toHaveCount(0);
  const patch = (await calls(context)).find(
    (call) => call.method === "PATCH" && call.path.endsWith(`/subscriptions/${subscriptionId}`),
  );
  expect(patch?.body).toEqual({ expiresAt: "2027-02-28 00:00:00" });
  expect(
    (
      await context.request.patch(
        `/api/admin/buildings/${buildingId}/subscriptions/${subscriptionId}`,
        { data: { planId: bronzeId } },
      )
    ).status(),
  ).toBe(409);
  expect(
    (
      await context.request.post(`/api/admin/buildings/${buildingId}/subscriptions`, {
        data: { planId: bronzeId, startedAt: "2027-02-30 00:00:00" },
      })
    ).status(),
  ).toBe(422);
  expect(
    (
      await context.request.post(`/api/admin/buildings/${buildingId}/subscriptions`, {
        data: { planId: bronzeId, startedAt: "2027-03-01T00:00:00Z" },
      })
    ).status(),
  ).toBe(422);
  await history.getByRole("button", { name: "ابطال اشتراک", exact: true }).click();
  let confirmation = page.getByRole("dialog", { name: "ابطال اشتراک ساختمان", exact: true });
  await confirmation.getByRole("button", { name: "انصراف", exact: true }).click();
  expect((await calls(context)).filter((call) => call.path.endsWith("/cancel"))).toHaveLength(0);
  await history.getByRole("button", { name: "ابطال اشتراک", exact: true }).click();
  confirmation = page.getByRole("dialog", { name: "ابطال اشتراک ساختمان", exact: true });
  await confirmation.getByRole("button", { name: "تأیید ابطال اشتراک", exact: true }).click();
  await expect(confirmation).toHaveCount(0);
  await expect(history.getByRole("article")).toContainText("باطل‌شده");
  const canceled = (await calls(context)).filter((call) =>
    call.path.endsWith(`/subscriptions/${subscriptionId}/cancel`),
  );
  expect(canceled).toHaveLength(1);
  expect(canceled[0].body).toBeNull();
  expect(
    (
      await context.request.post(
        `/api/admin/buildings/${otherId}/subscriptions/${subscriptionId}/cancel`,
      )
    ).status(),
  ).toBe(404);
});

test("building suspension and restoration require confirmation, respect denial and send no body", async ({
  context,
  page,
}) => {
  await signIn(context);
  await page.goto(`/admin/buildings/${buildingId}`);
  await page.getByRole("button", { name: "تعلیق ساختمان", exact: true }).click();
  const confirm = page.getByRole("dialog", { name: "تعلیق ساختمان", exact: true });
  await expect(confirm).toContainText("همه ساکنان");
  expect(
    (await calls(context)).filter(
      (call) => call.method === "POST" && call.path.endsWith("/suspend"),
    ),
  ).toHaveLength(0);
  await context.request.post(`${backend}/_test/admin/scenario/building-action-forbidden`);
  await confirm.getByRole("button", { name: "تأیید تعلیق ساختمان", exact: true }).click();
  await expect(confirm.getByRole("alert")).toContainText("اجازه تغییر وضعیت");
  await context.request.post(`${backend}/_test/admin/scenario/normal`);
  await confirm.getByRole("button", { name: "تأیید تعلیق ساختمان", exact: true }).click();
  await expect(confirm).toHaveCount(0);
  await page.getByRole("button", { name: "رفع تعلیق", exact: true }).click();
  await page
    .getByRole("dialog", { name: "رفع تعلیق ساختمان", exact: true })
    .getByRole("button", { name: "تأیید رفع تعلیق", exact: true })
    .click();
  await expect(page.getByRole("button", { name: "تعلیق ساختمان", exact: true })).toBeVisible();
  const writes = (await calls(context)).filter((call) =>
    /\/(?:suspend|unsuspend)$/.test(call.path),
  );
  expect(writes.every((call) => call.body === null)).toBe(true);
  expect(
    (await context.request.post(`/api/admin/buildings/${buildingId}/suspend?extra=1`)).status(),
  ).toBe(422);
});

test("building failures stay errors and do not become empty data or successful writes", async ({
  context,
  page,
}) => {
  await signIn(context);
  await context.request.post(`${backend}/_test/admin/scenario/buildings-malformed`);
  expect((await context.request.get("/api/admin/buildings")).status()).toBe(502);
  await context.request.post(`${backend}/_test/admin/scenario/buildings-failure`);
  await page.goto("/admin/buildings");
  const alert = page.getByRole("alert", { name: "خطای دریافت اطلاعات", exact: true });
  await expect(alert).toBeVisible();
  await expect(alert).not.toContainText("Private");
  await context.request.post(`${backend}/_test/admin/scenario/buildings-empty`);
  await alert.getByRole("button", { name: "تلاش دوباره", exact: true }).click();
  await expect(page.getByText("ساختمانی با این شرایط پیدا نشد.", { exact: true })).toBeVisible();
  await context.request.post(`${backend}/_test/admin/scenario/subscription-failure`);
  const result = await context.request.post(`/api/admin/buildings/${buildingId}/subscriptions`, {
    data: { planId: bronzeId, startedAt: "2027-02-01 00:00:00", expiresAt: null },
  });
  expect(result.status()).toBe(503);
  expect((await result.json()).message).toContain("نتیجه عملیات مشخص نشد");
});

test("building list, detail and subscription form fit both themes at all representative widths", async ({
  context,
  page,
}, testInfo) => {
  test.setTimeout(60000);
  await signIn(context);
  for (const dark of [false, true]) {
    await context.addCookies([
      { name: "balkon_theme", value: dark ? "dark" : "light", url: "http://127.0.0.1:3100" },
    ]);
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/admin/buildings");
      await expect(page.getByText("۲ ساختمان در این صفحه", { exact: true })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      if (width === 1440) await expect(page.getByRole("table")).toBeVisible();
      else await expect(page.getByRole("table")).toHaveCount(0);
      await page.goto(`/admin/buildings/${buildingId}`);
      await expect(
        page.getByRole("heading", { name: "ساختمان آزمون الف", exact: true }),
      ).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      if (width === 390 || width === 1440)
        await page.screenshot({
          path: testInfo.outputPath(`building-${dark ? "dark" : "light"}-${width}.png`),
          fullPage: true,
          animations: "disabled",
        });
      await page.getByRole("button", { name: "تخصیص پلن", exact: true }).click();
      const dialog = page.getByRole("dialog", { name: "تخصیص پلن به ساختمان", exact: true });
      await expect(dialog.getByLabel("پلن اشتراک", { exact: true })).toBeEnabled();
      expect(await dialog.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(
        true,
      );
      if (width === 390 || width === 1440)
        await dialog.screenshot({
          path: testInfo.outputPath(`assignment-${dark ? "dark" : "light"}-${width}.png`),
          animations: "disabled",
        });
      await dialog.getByRole("button", { name: "انصراف", exact: true }).click();
    }
  }
});
