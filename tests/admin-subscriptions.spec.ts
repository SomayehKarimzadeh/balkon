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

test("plan options require an active admin and use only the admin bearer without exposing it", async ({
  context,
}) => {
  expect((await context.request.get("/api/admin/subscription-plans")).status()).toBe(401);
  await context.addCookies([
    { name: "balkon_token", value: "test-otp-token", url: "http://127.0.0.1:3100", httpOnly: true },
  ]);
  expect((await context.request.get("/api/admin/subscription-plans")).status()).toBe(401);
  await signIn(context);
  const response = await context.request.get("/api/admin/subscription-plans");
  expect(response.status()).toBe(200);
  expect(response.headers()["cache-control"]).toContain("no-store");
  expect(await response.text()).not.toContain("fixture-admin-access-token");
  const calls = await (await context.request.get(`${backend}/_test/admin/requests`)).json();
  expect(
    calls.find(
      (call: { path: string }) => call.path === "/api/v1/admin/building-subscriptions/options",
    ),
  ).toMatchObject({
    method: "GET",
    body: null,
    authorization: "Bearer fixture-admin-access-token",
  });
  for (const scenario of ["not-admin", "inactive", "plans-forbidden"]) {
    await context.request.post(`${backend}/_test/admin/scenario/${scenario}`);
    expect((await context.request.get("/api/admin/subscription-plans")).status()).toBe(403);
  }
});

test("subscription page shows real ordered options and level zero with readable responsive cards in both themes", async ({
  context,
  page,
}, testInfo) => {
  await signIn(context);
  await page.goto("/admin");
  await page.getByRole("link", { name: "پلن‌های اشتراک", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/subscription-plans$/);
  const options = page.getByRole("region", { name: "گزینه‌های پلن اشتراک", exact: true });
  await expect(options.getByRole("article").getByRole("heading")).toHaveText(["پایه", "برنزی"]);
  await expect(options.locator("dd")).toHaveText(["۰", "۱"]);
  await expect(options).not.toContainText("BASIC");
  await expect(options).not.toContainText("/api/");
  for (const dark of [false, true]) {
    if (dark) await page.getByRole("button", { name: "فعال کردن حالت تیره" }).click();
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      await expect(options.getByRole("article", { name: "پلن پایه", exact: true })).toBeVisible();
      if (width === 390 || width === 1440)
        await page.screenshot({
          path: testInfo.outputPath(`plans-${dark ? "dark" : "light"}-${width}.png`),
          fullPage: true,
          animations: "disabled",
        });
    }
  }
});

test("empty, unavailable, malformed and forbidden plan options stay distinct from success", async ({
  context,
  page,
}) => {
  await signIn(context);
  await context.request.post(`${backend}/_test/admin/scenario/plans-empty`);
  await page.goto("/admin/subscription-plans");
  await expect(
    page.getByRole("heading", { name: "پلنی برای نمایش وجود ندارد", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(0);
  for (const scenario of ["plans-null", "plans-malformed", "plans-duplicate"]) {
    await context.request.post(`${backend}/_test/admin/scenario/${scenario}`);
    expect((await context.request.get("/api/admin/subscription-plans")).status()).toBe(502);
  }
  await context.request.post(`${backend}/_test/admin/scenario/plans-forbidden`);
  await page.reload();
  await expect(page.getByRole("alert", { name: "خطای دریافت پلن‌ها", exact: true })).toContainText(
    "اجازه مشاهده",
  );
  await expect(page.getByRole("article")).toHaveCount(0);
});

test("failed plan loading can be retried and additional plans come from the backend", async ({
  context,
  page,
}) => {
  await signIn(context);
  await context.request.post(`${backend}/_test/admin/scenario/plans-failure`);
  await page.goto("/admin/subscription-plans");
  const alert = page.getByRole("alert", { name: "خطای دریافت پلن‌ها", exact: true });
  await expect(alert).toBeVisible();
  await expect(alert).not.toContainText("Private");
  await context.request.post(`${backend}/_test/admin/scenario/plans-extra`);
  await alert.getByRole("button", { name: "تلاش دوباره", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(3);
  await expect(page.getByRole("article", { name: "پلن اشتراک سفارشی", exact: true })).toContainText(
    "۴",
  );
  await expect(alert).toHaveCount(0);
});

test("pending plan request displays the shared animated loading state before cards", async ({
  context,
  page,
}) => {
  await signIn(context);
  await context.request.post(`${backend}/_test/admin/scenario/plans-slow`);
  await page.goto("/admin/subscription-plans");
  const loading = page.getByRole("region", { name: "بارگذاری صفحه", exact: true });
  await expect(loading.getByRole("status")).toContainText("در حال دریافت پلن‌های اشتراک");
  await expect(page.getByRole("article")).toHaveCount(2);
  await expect(loading).toHaveCount(0);
});
