import { test, expect } from "@playwright/test";

const mockUrl = "http://127.0.0.1:3101";
test.beforeEach(async ({ request }) => {
  await request.post(`${mockUrl}/_test/reset`);
});

test("logout confirmation is cancellable and only revokes the current device", async ({
  page,
  context,
  request,
}) => {
  await context.addCookies([
    { name: "balkon_token", value: "test-otp-token", url: "http://127.0.0.1:3100", httpOnly: true },
  ]);
  await page.goto("/demo/manager");
  const trigger = page.getByRole("button", { name: "خروج از حساب کاربری" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "مطمئن هستید می‌خواهید خارج شوید؟" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "انصراف" }).click();
  await expect(dialog).toHaveCount(0);
  expect(await (await request.get(`${mockUrl}/_test/requests`)).json()).toEqual([]);
  await trigger.click();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await trigger.click();
  await dialog.getByRole("button", { name: "بله، خارج می‌شوم" }).click();
  await expect(page).toHaveURL(/\/login\?mode=live$/);
  expect(
    (await context.cookies()).find((cookie) => cookie.name === "balkon_token"),
  ).toBeUndefined();
  const calls = await (await request.get(`${mockUrl}/_test/requests`)).json();
  expect(calls).toEqual([
    {
      method: "POST",
      path: "/api/v1/auth/logout",
      body: null,
      accept: "application/json",
      authorization: "Bearer test-otp-token",
    },
  ]);
  expect((await context.request.post("/api/auth/me")).status()).toBe(401);
  // The other test device's token is unaffected.
  expect(
    (
      await request.post(`${mockUrl}/api/v1/auth/me`, {
        headers: { Authorization: "Bearer test-token" },
      })
    ).status(),
  ).toBe(200);
});

test("logout works on mobile and clears an expired local session", async ({ page, context }) => {
  await context.addCookies([
    { name: "balkon_token", value: "test-expired", url: "http://127.0.0.1:3100", httpOnly: true },
  ]);
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/demo/resident/more");
  await page.getByRole("button", { name: "خروج از حساب کاربری" }).filter({ visible: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  expect((await dialog.boundingBox())!.width).toBeLessThan(320);
  await dialog.getByRole("button", { name: "بله، خارج می‌شوم" }).click();
  await expect(page).toHaveURL(/\/login\?mode=live$/);
  expect(
    (await context.cookies()).find((cookie) => cookie.name === "balkon_token"),
  ).toBeUndefined();
});

test("logout failure keeps the session and lets the user retry or cancel", async ({
  page,
  context,
}) => {
  await context.addCookies([
    {
      name: "balkon_token",
      value: "test-logout-error",
      url: "http://127.0.0.1:3100",
      httpOnly: true,
    },
  ]);
  await page.goto("/demo/manager");
  await page.getByRole("button", { name: "خروج از حساب کاربری" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "بله، خارج می‌شوم" }).click();
  await expect(dialog.getByRole("alert")).toContainText("سرویس موقتاً در دسترس نیست");
  await expect(dialog.getByRole("button", { name: "بله، خارج می‌شوم" })).toBeEnabled();
  expect((await context.cookies()).find((cookie) => cookie.name === "balkon_token")?.value).toBe(
    "test-logout-error",
  );
  await dialog.getByRole("button", { name: "انصراف" }).click();
  await expect(page).toHaveURL(/\/demo\/manager$/);
});
