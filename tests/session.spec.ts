import { test, expect } from "@playwright/test";

test.beforeEach(async ({ request }) => {
  await request.post("http://127.0.0.1:3101/_test/reset");
});

test("password login rejects a cookie-only response without a usable API token", async ({
  context,
}) => {
  const response = await context.request.post("/api/auth/login", {
    data: { mobile: "09123456789", password: "222222" },
  });
  expect(response.status()).toBe(502);
  expect(await context.cookies()).toEqual([]);
  expect((await context.request.get("/api/contexts")).status()).toBe(401);
});

for (const otp of [true, false]) {
  test(`restore weekly session after ${otp ? "OTP" : "password"} login`, async ({
    context,
    page,
  }) => {
    const mobile = "09123456789";
    const response = await context.request.post(otp ? "/api/auth/otp/verify" : "/api/auth/login", {
      data: otp ? { mobile, code: "654987" } : { mobile, password: "654321" },
    });
    expect(response.ok()).toBe(true);
    const token = (await context.cookies()).find((c) => c.name === "balkon_token");
    expect(token?.httpOnly).toBe(true);
    expect(Math.abs(token!.expires - Date.now() / 1000 - 604800)).toBeLessThan(60);
    await page.goto("/login?mode=live");
    await expect(page.getByRole("dialog")).toBeVisible();
    const selected = await context.request.post("/api/contexts/select", {
      data: { contextCode: "ctx_test_resident" },
    });
    expect(selected.ok()).toBe(true);
    await page.close();
    const next = await context.newPage();
    await next.goto("/login");
    await expect(next).toHaveURL(/\/app\/resident$/);
    await next.reload();
    await expect(next.getByText(/۱۰۲ - مستأجر/).first()).toBeVisible();
    expect((await context.request.post("/api/auth/logout")).ok()).toBe(true);
    expect((await context.cookies()).filter((c) => c.name.startsWith("balkon_"))).toEqual([]);
    await next.goto("/login?mode=live");
    await expect(next.locator("input[type=tel]")).toBeVisible();
  });
}

test("expired token cannot restore a saved building", async ({ context, page }) => {
  await context.addCookies(
    ["balkon_token", "balkon_context"].map((name) => ({
      name,
      value: name === "balkon_token" ? "expired" : "ctx_test_management",
      url: "http://127.0.0.1:3100",
      httpOnly: true,
    })),
  );
  await page.goto("/login?mode=live");
  await expect(page.locator("input[type=tel]")).toBeVisible();
});
