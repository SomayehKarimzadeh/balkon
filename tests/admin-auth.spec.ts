import { expect, test, type BrowserContext, type Page } from "@playwright/test";

const backend = "http://127.0.0.1:3101";
const adminToken = "fixture-admin-access-token";
async function requestCode(context: BrowserContext) {
  return context.request.post("/api/admin/auth/otp", {
    data: { mobile: "09123456789", password: "fixture-admin-password" },
  });
}
async function login(context: BrowserContext) {
  expect((await requestCode(context)).status()).toBe(200);
  return context.request.post("/api/admin/auth/login", { data: { code: "48275" } });
}
async function fillCredentials(page: Page) {
  await page.getByLabel("شماره موبایل", { exact: true }).fill("09123456789");
  await page.getByLabel("رمز عبور", { exact: true }).fill("fixture-admin-password");
  await page.getByRole("button", { name: "دریافت کد تأیید", exact: true }).click();
  await expect(page.getByLabel("کد تأیید پیامکی", { exact: true })).toBeVisible();
}
test.beforeEach(async ({ request }) => {
  await request.post(`${backend}/_test/reset`);
});

test("admin credentials, five-digit OTP, real profile and remote logout remain separate from the building session", async ({
  context,
  page,
}) => {
  await context.addCookies([
    { name: "balkon_token", value: "test-otp-token", url: "http://127.0.0.1:3100", httpOnly: true },
  ]);
  await page.goto("/admin/login");
  await page.getByLabel("شماره موبایل", { exact: true }).fill("+۹۸ ۹۱۲ ۳۴۵ ۶۷۸۹");
  await page.getByLabel("رمز عبور", { exact: true }).fill(" fixture-admin-password ");
  await page.getByRole("button", { name: "دریافت کد تأیید", exact: true }).click();
  await expect(page.getByLabel("کد تأیید پیامکی", { exact: true })).toBeVisible();
  expect(
    (await context.cookies()).find((cookie) => cookie.name === "balkon_admin_token"),
  ).toBeUndefined();
  await page.getByLabel("کد تأیید پیامکی", { exact: true }).fill("۴۸۲۷۵");
  const loggedIn = page.waitForResponse((response) =>
    response.url().endsWith("/api/admin/auth/login"),
  );
  await page.getByRole("button", { name: "تأیید کد و ورود", exact: true }).click();
  expect(await (await loggedIn).text()).not.toContain(adminToken);
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { name: "پیشخوان ادمین", exact: true })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "مدیر آزمایشی، خوش آمدید", exact: true }),
  ).toBeVisible();
  const cookie = (await context.cookies()).find((cookie) => cookie.name === "balkon_admin_token");
  expect(cookie?.httpOnly).toBe(true);
  expect(cookie?.secure).toBe(true);
  expect(cookie?.sameSite).toBe("Strict");
  expect(Math.abs(cookie!.expires - Date.now() / 1000 - 7 * 24 * 60 * 60)).toBeLessThan(60);
  expect(
    await page.evaluate(() =>
      JSON.stringify({
        cookie: document.cookie,
        local: { ...localStorage },
        session: { ...sessionStorage },
      }),
    ),
  ).not.toContain(adminToken);
  await page
    .getByRole("navigation", { name: "منوی ادمین" })
    .getByRole("link", { name: "حساب من", exact: true })
    .click();
  await expect(page.getByRole("region", { name: "اطلاعات تماس", exact: true })).toContainText(
    "admin@example.test",
  );
  await expect(page.getByRole("region", { name: "اطلاعات شخصی", exact: true })).toContainText(
    "0012345678",
  );
  await expect(page.getByRole("region", { name: "نقش‌های سامانه", exact: true })).toContainText(
    "سوپر ادمین",
  );
  await expect(page.locator("main")).not.toContainText("تاریخ تولد");
  const profileResponse = await context.request.get("/api/admin/auth/profile");
  const profile = await profileResponse.text();
  expect(profile).not.toContain(adminToken);
  expect(profile).not.toContain("private-ip");
  expect(profile).not.toContain("private-building-id");
  expect(profileResponse.headers()["cache-control"]).toContain("no-store");
  await page.reload();
  await expect(page.getByRole("heading", { name: "پروفایل ادمین", exact: true })).toBeVisible();
  await page.goto("/admin/login");
  await expect(page).toHaveURL(/\/admin$/);
  const calls = await (await context.request.get(`${backend}/_test/admin/requests`)).json();
  expect(calls.find((call: { path: string }) => call.path.endsWith("/otp"))).toMatchObject({
    body: { mobile: "09123456789", password: " fixture-admin-password " },
    authorization: null,
  });
  expect(calls.find((call: { path: string }) => call.path.endsWith("/login"))).toMatchObject({
    body: { mobile: "09123456789", password: "48275" },
    authorization: null,
  });
  expect(
    calls
      .filter((call: { path: string }) => call.path.endsWith("/getProfile"))
      .every((call: { authorization: string }) => call.authorization === `Bearer ${adminToken}`),
  ).toBe(true);
  const logoutTrigger = page.getByRole("button", { name: "خروج", exact: true });
  const confirmation = page.getByRole("dialog", {
    name: "مطمئن هستید می‌خواهید خارج شوید؟",
    exact: true,
  });
  for (const dark of [false, true]) {
    if (dark) await page.getByRole("button", { name: "فعال کردن حالت تیره" }).click();
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await logoutTrigger.click();
      await expect(confirmation).toBeVisible();
      expect((await confirmation.boundingBox())!.width).toBeLessThan(width);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      await confirmation.getByRole("button", { name: "انصراف", exact: true }).click();
      await expect(confirmation).toHaveCount(0);
    }
  }
  await logoutTrigger.click();
  await page.keyboard.press("Escape");
  await expect(confirmation).toHaveCount(0);
  const beforeConfirmation = await (
    await context.request.get(`${backend}/_test/admin/requests`)
  ).json();
  expect(beforeConfirmation.some((call: { path: string }) => call.path.endsWith("/logout"))).toBe(
    false,
  );
  await logoutTrigger.click();
  await confirmation.getByRole("button", { name: "بله، خارج می‌شوم", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  expect(
    (await context.cookies()).find((cookie) => cookie.name === "balkon_admin_token"),
  ).toBeUndefined();
  expect((await context.cookies()).find((cookie) => cookie.name === "balkon_token")?.value).toBe(
    "test-otp-token",
  );
  const finalCalls = await (await context.request.get(`${backend}/_test/admin/requests`)).json();
  expect(finalCalls.find((call: { path: string }) => call.path.endsWith("/logout"))).toMatchObject({
    method: "POST",
    authorization: `Bearer ${adminToken}`,
    body: null,
  });
});

test("unauthenticated requests, invalid credentials and cross-site requests never enter the admin workflow", async ({
  context,
  page,
}) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
  expect((await context.request.get("/api/admin/auth/profile")).status()).toBe(401);
  expect(
    (await context.request.post("/api/admin/auth/login", { data: { code: "48275" } })).status(),
  ).toBe(409);
  expect(
    (
      await context.request.post("/api/admin/auth/otp", {
        data: { mobile: "invalid", password: "anything" },
      })
    ).status(),
  ).toBe(422);
  expect(
    (
      await context.request.post("/api/admin/auth/otp", {
        data: { mobile: "09123456789", password: "" },
      })
    ).status(),
  ).toBe(422);
  expect(
    (
      await context.request.post("/api/admin/auth/otp", {
        data: "bad-json",
        headers: { "Content-Type": "application/json" },
      })
    ).status(),
  ).toBe(400);
  expect(
    (
      await context.request.post("/api/admin/auth/otp", {
        data: { mobile: "09123456789", password: "fixture-admin-password" },
        headers: { Origin: "https://unrelated.example" },
      })
    ).status(),
  ).toBe(403);
  expect(await (await context.request.get(`${backend}/_test/admin/requests`)).json()).toEqual([]);
  await context.addCookies([
    { name: "balkon_token", value: "test-otp-token", url: "http://127.0.0.1:3100", httpOnly: true },
  ]);
  expect((await context.request.get("/api/admin/auth/profile")).status()).toBe(401);
});

test("the backend OTP_SEND response opens the admin OTP step and permits verification", async ({
  context,
  page,
}) => {
  await context.request.post(`${backend}/_test/admin/scenario/otp-send`);
  await page.goto("/admin/login");
  await fillCredentials(page);
  await page.getByLabel("کد تأیید پیامکی", { exact: true }).fill("48275");
  await page.getByRole("button", { name: "تأیید کد و ورود", exact: true }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { name: "پیشخوان ادمین", exact: true })).toBeVisible();
});

test("OTP delivery failures do not start a challenge or retry automatically", async ({
  context,
}) => {
  for (const [scenario, status] of [
    ["otp-failure", 401],
    ["otp-rate-limit", 429],
    ["otp-bad-contract", 502],
  ] as const) {
    await context.request.post(`${backend}/_test/reset`);
    await context.request.post(`${backend}/_test/admin/scenario/${scenario}`);
    const response = await requestCode(context);
    expect(response.status()).toBe(status);
    expect(await response.text()).not.toContain("INTERNAL_AUTH_DIAGNOSTIC");
    expect(
      (await context.cookies()).some(
        (cookie) => cookie.name === "balkon_admin_challenge" && cookie.value,
      ),
    ).toBe(false);
    expect(
      await (await context.request.get(`${backend}/_test/admin/requests`)).json(),
    ).toHaveLength(1);
  }
});

test("the OTP step resumes after reload, explains invalid codes, and restarting clears the challenge and password", async ({
  context,
  page,
}) => {
  await page.goto("/admin/login");
  await fillCredentials(page);
  await page.reload();
  await expect(page.getByLabel("کد تأیید پیامکی", { exact: true })).toBeVisible();
  await page.getByLabel("کد تأیید پیامکی", { exact: true }).fill("00000");
  await page.getByRole("button", { name: "تأیید کد و ورود", exact: true }).click();
  const form = page.getByRole("form", { name: "تأیید پیامکی ادمین" });
  await expect(form.getByRole("alert")).toContainText("کد تأیید نادرست یا منقضی شده است.");
  await expect(form.getByRole("alert")).not.toContainText("INTERNAL");
  await page.getByRole("button", { name: "اصلاح اطلاعات یا دریافت کد جدید", exact: true }).click();
  await expect(page.getByLabel("رمز عبور", { exact: true })).toHaveValue("");
  await expect(page.getByLabel("شماره موبایل", { exact: true })).toHaveValue("09123456789");
  expect(
    (await context.cookies()).some(
      (cookie) => cookie.name === "balkon_admin_challenge" && cookie.value,
    ),
  ).toBe(false);
  await page.reload();
  await expect(page.getByRole("form", { name: "اطلاعات ورود ادمین" })).toBeVisible();
});

test("missing tokens, non-admin accounts, inactive accounts and invalid profiles cannot create a session", async ({
  context,
}) => {
  for (const [scenario, status] of [
    ["login-no-token", 502],
    ["not-admin", 403],
    ["inactive", 403],
    ["profile-malformed", 502],
    ["profile-failure", 503],
  ] as const) {
    await context.clearCookies();
    await context.request.post(`${backend}/_test/reset`);
    await context.request.post(`${backend}/_test/admin/scenario/${scenario}`);
    const response = await login(context);
    expect(response.status()).toBe(status);
    expect(await response.text()).not.toContain("Private");
    expect(
      (await context.cookies()).some(
        (cookie) => cookie.name === "balkon_admin_token" && cookie.value,
      ),
    ).toBe(false);
  }
});

test("a modified challenge is rejected before the login request reaches the backend", async ({
  context,
}) => {
  await requestCode(context);
  const cookie = (await context.cookies()).find(
    (cookie) => cookie.name === "balkon_admin_challenge",
  )!;
  await context.addCookies([
    { ...cookie, value: `${cookie.value.slice(0, -1)}${cookie.value.endsWith("A") ? "B" : "A"}` },
  ]);
  expect(
    (await context.request.post("/api/admin/auth/login", { data: { code: "48275" } })).status(),
  ).toBe(409);
  const calls = await (await context.request.get(`${backend}/_test/admin/requests`)).json();
  expect(calls.every((call: { path: string }) => !call.path.endsWith("/login"))).toBe(true);
});

test("logout failures retain the admin session, and profile outages show a retry screen", async ({
  context,
  page,
}) => {
  expect((await login(context)).status()).toBe(200);
  await context.request.post(`${backend}/_test/admin/scenario/logout-failure`);
  const response = await context.request.post("/api/admin/auth/logout");
  expect(response.status()).toBe(503);
  expect(
    (await context.cookies()).find((cookie) => cookie.name === "balkon_admin_token")?.value,
  ).toBe(adminToken);
  await context.request.post(`${backend}/_test/admin/scenario/profile-failure`);
  await page.goto("/admin");
  await expect(
    page.getByRole("heading", { name: "دریافت اطلاعات پنل ممکن نشد", exact: true }),
  ).toBeVisible();
  await expect(page.locator("body")).not.toContainText("Private");
});

test("admin login, OTP, dashboard and profile fit all required widths and both themes", async ({
  page,
}, testInfo) => {
  test.setTimeout(60000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/admin/login");
  for (const dark of [false, true]) {
    if (dark) await page.getByRole("button", { name: "فعال کردن حالت تیره" }).click();
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      if (width === 390 || width === 1440)
        await page.screenshot({
          path: testInfo.outputPath(`admin-login-${dark ? "dark" : "light"}-${width}.png`),
          fullPage: true,
          animations: "disabled",
        });
    }
  }
  await fillCredentials(page);
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
  await page.getByLabel("کد تأیید پیامکی", { exact: true }).fill("48275");
  await page.getByRole("button", { name: "تأیید کد و ورود", exact: true }).click();
  await expect(page).toHaveURL(/\/admin$/);
  for (const dark of [true, false]) {
    if (!dark) await page.getByRole("button", { name: "فعال کردن حالت روشن" }).click();
    for (const url of ["/admin", "/admin/profile"]) {
      await page.goto(url);
      const response = await page.request.get(url);
      expect(response.headers()["x-robots-tag"]).toBe("noindex, nofollow");
      expect(await response.text()).not.toContain(adminToken);
      for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          `${url}, ${width}`,
        ).toBe(true);
        if (url.endsWith("/profile") && (width === 390 || width === 1440))
          await page.screenshot({
            path: testInfo.outputPath(`admin-profile-${dark ? "dark" : "light"}-${width}.png`),
            fullPage: true,
            animations: "disabled",
          });
      }
    }
  }
  expect(errors).toEqual([]);
});
