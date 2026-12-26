import { test, expect } from "@playwright/test";

const mockUrl = "http://127.0.0.1:3101";
test.beforeEach(async ({ request }) => {
  await request.post(`${mockUrl}/_test/reset`);
});

test("an unhydrated login form cannot submit a phone number into the URL", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:3100/login?mode=live");
    const phone = page.getByLabel("شماره موبایل", { exact: true });
    await phone.fill("09123456789");
    await expect(page.locator('form button[type="submit"]')).toBeDisabled();
    await phone.press("Enter");
    expect(new URL(page.url()).searchParams.has("mobile")).toBe(false);
  } finally {
    await context.close();
  }
});

test("proxy validates input and forwards the documented normalized JSON contract", async ({
  request,
}) => {
  expect((await request.post("/api/auth/otp", { data: { mobile: "bad" } })).status()).toBe(422);
  expect(
    (
      await request.post("/api/auth/otp", {
        data: Buffer.from("not json"),
        headers: { "Content-Type": "application/json" },
      })
    ).status(),
  ).toBe(400);
  expect(await (await request.get(`${mockUrl}/_test/requests`)).json()).toEqual([]);
  const response = await request.post("/api/auth/otp", { data: { mobile: "۰۹۱۲۳۴۵۶۷۸۹" } });
  expect(response.status()).toBe(200);
  expect(response.headers()["cache-control"]).toBe("no-store");
  expect(await response.json()).toMatchObject({ success: true, code: "OTP_SEND", data: null });
  const calls = await (await request.get(`${mockUrl}/_test/requests`)).json();
  expect(calls).toEqual([
    {
      method: "POST",
      path: "/api/v1/auth/otp",
      body: { mobile: "09123456789" },
      contentType: "application/json",
      accept: "application/json",
    },
  ]);
});

test("phone success opens OTP, resend is explicit, and the old fixed code grants no login", async ({
  page,
  request,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.clock.install();
  await page.goto("/login?mode=live", { waitUntil: "load" });
  expect(await (await request.get(`${mockUrl}/_test/requests`)).json()).toEqual([]);
  const phone = page.getByLabel("شماره موبایل", { exact: true });
  const submit = page.getByRole("button", { name: "ارسال کد تأیید", exact: true });
  await phone.fill("0912");
  await submit.click();
  await expect(page.locator("#mobile-error")).toBeVisible();
  expect(await (await request.get(`${mockUrl}/_test/requests`)).json()).toEqual([]);
  await phone.fill("۰۹۱۲۳۴۵۶۷۸۹");
  await submit.click();
  const code = page.getByLabel("کد تأیید ۶ رقمی", { exact: true });
  await expect(code).toBeFocused();
  await expect(page.getByRole("status")).toHaveText("کد تأیید در آزمون ارسال شد.");
  await code.fill("111111");
  await expect(page.getByRole("button", { name: "تأیید کد و ورود", exact: true })).toBeEnabled();
  await code.press("Enter");
  await expect(page.getByRole("form", { name: "ورود کد تأیید" }).getByRole("alert")).toHaveText(
    "کد تأیید نامعتبر یا منقضی شده است. کد صحیح را وارد کنید یا کد جدید بگیرید.",
  );
  await expect(code).toHaveValue("");
  await expect(code).toBeFocused();
  await expect(page.getByRole("button", { name: "تأیید کد و ورود", exact: true })).toBeDisabled();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const resend = page.getByRole("button", { name: "ارسال مجدد کد", exact: true });
  await expect(resend).toBeDisabled();
  await page.clock.fastForward(61_000);
  await resend.click();
  await expect(resend).toBeDisabled();
  await expect(code).toHaveValue("");
  expect(await (await request.get(`${mockUrl}/_test/requests`)).json()).toHaveLength(3);
  await page.getByRole("button", { name: "اصلاح شماره موبایل", exact: true }).click();
  await expect(phone).toHaveValue("09123456789");
  await page
    .getByRole("group", { name: "انتخاب روش ورود" })
    .getByRole("button", { name: "ورود با رمز عبور", exact: true })
    .click();
  await page.getByLabel("رمز عبور", { exact: true }).fill("654321");
  const passwordSubmit = page
    .getByRole("form", { name: "ورود با رمز عبور" })
    .getByRole("button", { name: "ورود با رمز عبور", exact: true });
  await expect(passwordSubmit).toBeEnabled();
  await passwordSubmit.click();
  await expect(page.getByRole("dialog").getByRole("radio")).toHaveCount(2);
  const calls = await (await request.get(`${mockUrl}/_test/requests`)).json();
  expect(calls).toHaveLength(5);
  expect(calls[4]).toMatchObject({ method: "GET", path: "/api/v1/contexts", body: null });
  expect(calls[3]).toMatchObject({
    path: "/api/v1/auth/login",
    body: { mobile: "09123456789", password: "654321" },
  });
  expect(errors).toEqual([]);
});

test("six digit OTP verification opens role selection only after a real token response", async ({
  page,
  context,
  request,
}) => {
  await page.goto("/login?mode=live");
  await page.getByLabel("شماره موبایل", { exact: true }).fill("09123456789");
  await page.getByRole("button", { name: "ارسال کد تأیید", exact: true }).click();
  const input = page.getByLabel("کد تأیید ۶ رقمی", { exact: true });
  const submit = page.getByRole("button", { name: "تأیید کد و ورود", exact: true });
  await input.fill("۶۵۴۹۸");
  await expect(submit).toBeDisabled();
  await input.fill("۶۵۴۹۸۷");
  await expect(submit).toBeEnabled();
  await submit.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  const token = (await context.cookies()).find((cookie) => cookie.name === "balkon_token");
  expect(token?.value).toBe("test-otp-token");
  expect(token?.httpOnly).toBe(true);
  await expect(page.getByRole("radio", { name: /مدیر ساختمان/ })).toBeVisible();
  const calls = await (await request.get(`${mockUrl}/_test/requests`)).json();
  expect(calls).toHaveLength(3);
  expect(calls[1]).toMatchObject({
    path: "/api/v1/auth/login",
    body: { mobile: "09123456789", password: "654987" },
  });
  await page.getByRole("radio", { name: /مدیر ساختمان/ }).check();
  await page.getByRole("button", { name: "تأیید ساختمان و ادامه" }).click();
  await expect(page).toHaveURL(/\/app\/manager$/);
  const finalCalls = await (await request.get(`${mockUrl}/_test/requests`)).json();
  expect(finalCalls[2]).toMatchObject({
    method: "GET",
    path: "/api/v1/contexts",
    body: null,
    authorization: "Bearer test-otp-token",
  });
  expect(finalCalls[3]).toMatchObject({
    method: "POST",
    path: "/api/v1/contexts/select",
    body: { contextCode: "ctx_test_management" },
    authorization: "Bearer test-otp-token",
  });
});

test("USER_NOT_FOUND lets the user correct their mobile without creating a session", async ({
  page,
  context,
  request,
}) => {
  await page.goto("/login?mode=live");
  await page.getByLabel("شماره موبایل", { exact: true }).fill("09123456787");
  await page.getByRole("button", { name: "ارسال کد تأیید", exact: true }).click();
  const code = page.getByLabel("کد تأیید ۶ رقمی", { exact: true });
  await code.fill("654987");
  const submit = page.getByRole("button", { name: "تأیید کد و ورود", exact: true });
  const response = page.waitForResponse((response) =>
    response.url().endsWith("/api/auth/otp/verify"),
  );
  await submit.click();
  expect((await response).status()).toBe(404);
  await expect(page.getByRole("form", { name: "ورود کد تأیید" }).getByRole("alert")).toHaveText(
    "کاربری با این شماره موبایل یافت نشد. شماره موبایل خود را اصلاح کنید.",
  );
  await expect(submit).toBeDisabled();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(
    (await context.cookies()).find((cookie) => cookie.name === "balkon_token"),
  ).toBeUndefined();
  expect(await (await request.get(`${mockUrl}/_test/requests`)).json()).toHaveLength(2);
  await page.getByRole("button", { name: "اصلاح شماره موبایل", exact: true }).click();
  await expect(page.getByLabel("شماره موبایل", { exact: true })).toBeEditable();
  await expect(page.getByLabel("شماره موبایل", { exact: true })).toHaveValue("09123456787");
});

for (const [mobile, status] of [
  ["09123456780", 422],
  ["09123456781", 503],
  ["09123456782", 400],
  ["09123456783", 502],
  ["09123456784", 502],
  ["09123456785", 429],
] as const) {
  test(`upstream failure ${mobile.slice(-1)} is returned without retry or a success screen`, async ({
    page,
    request,
  }) => {
    await page.goto("/login?mode=live", { waitUntil: "load" });
    await page.getByLabel("شماره موبایل", { exact: true }).fill(mobile);
    const responsePromise = page.waitForResponse((response) =>
      response.url().endsWith("/api/auth/otp"),
    );
    await page.getByRole("button", { name: "ارسال کد تأیید", exact: true }).click();
    expect((await responsePromise).status()).toBe(status);
    await expect(page.locator("main").getByRole("alert")).toBeVisible();
    await expect(page.getByLabel("کد تأیید ۶ رقمی", { exact: true })).toHaveCount(0);
    await expect(page.getByText("Private upstream diagnostic", { exact: true })).toHaveCount(0);
    await page.evaluate(() => {
      window.dispatchEvent(new Event("online"));
      window.dispatchEvent(new Event("focus"));
    });
    expect(await (await request.get(`${mockUrl}/_test/requests`)).json()).toHaveLength(1);
  });
}

test("pending request disables duplicate submission and method switching", async ({
  page,
  request,
}) => {
  await page.goto("/login?mode=live", { waitUntil: "load" });
  const phone = page.getByLabel("شماره موبایل", { exact: true });
  await phone.fill("09123456786");
  await page.getByRole("button", { name: "ارسال کد تأیید", exact: true }).click();
  await expect(page.getByRole("button", { name: "در حال ارسال کد…", exact: true })).toBeDisabled();
  await expect(phone).toBeDisabled();
  await expect(
    page
      .getByRole("group", { name: "انتخاب روش ورود" })
      .getByRole("button", { name: "ورود با رمز عبور", exact: true }),
  ).toBeDisabled();
  await expect(page.getByLabel("کد تأیید ۶ رقمی", { exact: true })).toBeVisible();
  expect(await (await request.get(`${mockUrl}/_test/requests`)).json()).toHaveLength(1);
});

test("an offline submission fails without queueing an SMS on reconnect", async ({
  page,
  context,
  request,
}) => {
  await page.goto("/login?mode=live", { waitUntil: "load" });
  await page.getByLabel("شماره موبایل", { exact: true }).fill("09123456789");
  await context.setOffline(true);
  await page.getByRole("button", { name: "ارسال کد تأیید", exact: true }).click();
  await expect(page.locator("main").getByRole("alert")).toBeVisible();
  await context.setOffline(false);
  await page.getByLabel("شماره موبایل", { exact: true }).focus();
  expect(await (await request.get(`${mockUrl}/_test/requests`)).json()).toEqual([]);
});
