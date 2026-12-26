import { test, expect } from "@playwright/test";

const mockUrl = "http://127.0.0.1:3101";
test.beforeEach(async ({ request }) => {
  await request.post(`${mockUrl}/_test/reset`);
});

test("profile requires an authenticated cookie and never forwards an anonymous request", async ({
  request,
  page,
}) => {
  expect((await request.post("/api/auth/me")).status()).toBe(401);
  await page.goto("/profile");
  await expect(page.getByRole("heading", { name: "ورود به حساب لازم است" })).toBeVisible();
  await expect(
    page.getByRole("link", { name: "ورود به حساب کاربری", exact: true }).last(),
  ).toHaveAttribute("href", "/login?mode=live");
  expect(await (await request.get(`${mockUrl}/_test/requests`)).json()).toEqual([]);
});

test("OTP login makes the real profile available from the dashboard, on laptop and mobile", async ({
  page,
  context,
  request,
}) => {
  await page.goto("/login?mode=live");
  await page.getByLabel("شماره موبایل", { exact: true }).fill("09123456789");
  await page.getByRole("button", { name: "ارسال کد تأیید", exact: true }).click();
  await page.getByLabel("کد تأیید ۶ رقمی", { exact: true }).fill("654987");
  await page.getByRole("button", { name: "تأیید کد و ورود", exact: true }).click();
  await page.getByRole("radio", { name: /مدیر ساختمان/ }).check();
  await page.getByRole("button", { name: "تأیید ساختمان و ادامه" }).click();
  await expect(page).toHaveURL(/\/app\/manager$/);
  const responsePromise = page.waitForResponse((response) =>
    response.url().endsWith("/api/auth/me"),
  );
  await page.getByRole("link", { name: "مشاهده پروفایل حساب کاربری", exact: true }).click();
  const response = await responsePromise;
  expect(response.status()).toBe(200);
  expect(response.headers()["cache-control"]).toContain("no-store");
  expect((await response.json()).data.privateField).toBeUndefined();
  await expect(page.getByRole("heading", { name: "کاربر آزمایشی" })).toBeVisible();
  await expect(page.getByText("profile@example.test")).toBeVisible();
  await expect(page.getByText("ثبت نشده", { exact: true }).first()).toBeVisible();
  await page.getByText("تنظیمات فعلی حساب", { exact: true }).click();
  await expect(page.getByText("زبان حساب · فارسی")).toBeVisible();
  const calls = await (await request.get(`${mockUrl}/_test/requests`)).json();
  expect(calls.filter((call: { path: string }) => call.path === "/api/v1/auth/me")).toEqual([
    {
      method: "POST",
      path: "/api/v1/auth/me",
      body: null,
      accept: "application/json",
      authorization: "Bearer test-otp-token",
    },
  ]);
  expect((await context.cookies()).find((cookie) => cookie.name === "balkon_token")?.httpOnly).toBe(
    true,
  );
  for (const width of [320, 390, 768, 1366]) {
    await page.setViewportSize({ width, height: 768 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
  await page.reload();
  await expect(page.getByRole("heading", { name: "کاربر آزمایشی" })).toBeVisible();
});

for (const [token, status, message] of [
  ["test-expired", 401, "نشست ورود شما معتبر نیست یا منقضی شده است"],
  ["test-forbidden", 403, "شما مجوز مشاهده این پروفایل را ندارید"],
  ["test-server-error", 503, "سرویس موقتاً در دسترس نیست"],
] as const) {
  test(`profile handles ${status} without showing account data`, async ({ page, context }) => {
    await context.addCookies([
      { name: "balkon_token", value: token, url: "http://127.0.0.1:3100", httpOnly: true },
    ]);
    const responsePromise = page.waitForResponse((response) =>
      response.url().endsWith("/api/auth/me"),
    );
    await page.goto("/profile");
    expect((await responsePromise).status()).toBe(status);
    await expect(page.locator("main").getByRole("alert")).toContainText(message);
    await expect(page.getByRole("heading", { name: "کاربر آزمایشی" })).toHaveCount(0);
  });
}

test("mobile profile keeps logout at the top and hides guest actions until logout", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await context.addCookies([
    { name: "balkon_token", value: "test-otp-token", url: "http://127.0.0.1:3100", httpOnly: true },
  ]);
  await page.goto("/");
  await expect(page.getByText("ورود به سامانه", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "داشبورد من" })).toBeVisible();
  await page.goto("/profile");
  const logout = page.getByRole("button", { name: /خروج/ });
  await expect(logout).toBeInViewport();
  const bar = page.getByRole("group", { name: "عملیات حساب" });
  const refresh = bar.getByRole("button", { name: "به‌روزرسانی اطلاعات" });
  await expect(refresh).toBeInViewport();
  await expect(bar.getByRole("link", { name: "بازگشت به داشبورد" })).toBeInViewport();
  for (const width of [320, 390, 768, 1366]) {
    await page.setViewportSize({ width, height: 568 });
    expect(
      await bar.evaluate(
        (el) =>
          el.scrollWidth <= el.clientWidth &&
          [...el.children].every((item) => item.getBoundingClientRect().height >= 44),
      ),
    ).toBe(true);
  }
  await page.setViewportSize({ width: 320, height: 568 });
  await Promise.all([
    page.waitForResponse((r) => r.url().endsWith("/api/auth/me")),
    refresh.click(),
  ]);
  await expect(page.locator(".header-login")).toHaveCount(0);
  await logout.click();
  await page.getByRole("dialog").getByRole("button", { name: "بله، خارج می‌شوم" }).click();
  await expect(page).toHaveURL(/login/);
  await page.goto("/");
  await expect(page.locator(".header-login")).toBeVisible();
});
