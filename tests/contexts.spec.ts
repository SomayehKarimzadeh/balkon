import { test, expect } from "@playwright/test";

const mockUrl = "http://127.0.0.1:3101";
test.beforeEach(async ({ request }) => {
  await request.post(`${mockUrl}/_test/reset`);
});

test("context routes require authentication and forward the chosen contextCode unchanged", async ({
  request,
  context,
}) => {
  expect((await request.get("/api/contexts")).status()).toBe(401);
  expect(
    (
      await request.post("/api/contexts/select", { data: { contextCode: "ctx_test_resident" } })
    ).status(),
  ).toBe(401);
  expect(await (await request.get(`${mockUrl}/_test/requests`)).json()).toEqual([]);
  await context.addCookies([
    { name: "balkon_token", value: "test-otp-token", url: "http://127.0.0.1:3100", httpOnly: true },
  ]);
  const list = await context.request.get("/api/contexts");
  expect(list.status()).toBe(200);
  const contexts = (await list.json()).data.availableContexts;
  const code = contexts[1].contextCode;
  expect(
    (await context.request.post("/api/contexts/select", { data: { contextCode: "" } })).status(),
  ).toBe(422);
  expect(
    (
      await context.request.post("/api/contexts/select", {
        data: { contextCode: contexts[1].contextId },
      })
    ).status(),
  ).toBe(403);
  const selected = await context.request.post("/api/contexts/select", {
    data: { contextCode: code },
  });
  expect(selected.status()).toBe(200);
  const result = await selected.json();
  expect(result).toMatchObject({
    success: true,
    statusCode: 200,
    code: "SUCCESS_READ_DATA",
    errors: null,
    meta: { requestId: null },
    data: {
      selectedContext: { contextCode: code },
      availableContexts: contexts,
      subscription: { status: "INACTIVE" },
      features: { "finance.base": { enabled: false } },
    },
  });
  expect(result.data.navigation.length).toBeGreaterThan(0);
  expect(selected.headers()["cache-control"]).toContain("no-store");
  const calls = await (await request.get(`${mockUrl}/_test/requests`)).json();
  expect(calls).toHaveLength(3);
  expect(calls[2]).toMatchObject({
    path: "/api/v1/contexts/select",
    body: { contextCode: code },
    authorization: "Bearer test-otp-token",
  });
});

test("resident selection and later switching use real context choices", async ({
  page,
  context,
  request,
}) => {
  await context.addCookies([
    { name: "balkon_token", value: "test-otp-token", url: "http://127.0.0.1:3100", httpOnly: true },
  ]);
  await page.goto("/demo/manager");
  await page.getByRole("button", { name: "تغییر ساختمان و نقش", exact: true }).click();
  await page.getByRole("radio", { name: /مستأجر/ }).check();
  await page.getByRole("button", { name: "تأیید ساختمان و ادامه" }).click();
  await expect(page).toHaveURL(/\/app\/resident$/);
  await expect(
    page.getByText("ساختمان آزمایشی - واحد ۱۰۲ - مستأجر", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "تغییر ساختمان و نقش", exact: true }).click();
  await page.getByRole("radio", { name: /مدیر ساختمان/ }).check();
  await page.getByRole("button", { name: "تأیید ساختمان و ادامه" }).click();
  await expect(page).toHaveURL(/\/app\/manager$/);
  const calls = await (await request.get(`${mockUrl}/_test/requests`)).json();
  expect(
    calls
      .filter((call: { path: string }) => call.path === "/api/v1/contexts/select")
      .map((call: { body: unknown }) => call.body),
  ).toEqual([{ contextCode: "ctx_test_resident" }, { contextCode: "ctx_test_management" }]);
});

test("empty list and forbidden selection stay on the selection screen", async ({
  page,
  context,
}) => {
  await context.addCookies([
    {
      name: "balkon_token",
      value: "test-empty-contexts",
      url: "http://127.0.0.1:3100",
      httpOnly: true,
    },
  ]);
  await page.goto("/demo/manager");
  await page.getByRole("button", { name: "تغییر ساختمان و نقش", exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText("هنوز عضو هیچ ساختمانی نیستید");
  await expect(page.getByRole("radio")).toHaveCount(0);
  await page.getByRole("button", { name: "انصراف" }).click();
  await context.addCookies([
    {
      name: "balkon_token",
      value: "test-suspended-context",
      url: "http://127.0.0.1:3100",
      httpOnly: true,
    },
  ]);
  await page.reload();
  await page.getByRole("button", { name: "تغییر ساختمان و نقش", exact: true }).click();
  await page.getByRole("radio", { name: /مستأجر/ }).check();
  await page.getByRole("button", { name: "تأیید ساختمان و ادامه" }).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "عضویت یا دسترسی ساختمان معتبر نیست",
  );
  await expect(page).toHaveURL(/\/demo\/manager$/);
});

test("saved selection comes only from GET and stale local cookies never select a role", async ({
  page,
  context,
  request,
}) => {
  await context.addCookies(
    ["balkon_token", "balkon_context"].map((name) => ({
      name,
      value: name === "balkon_token" ? "test-otp-token" : "ctx_test_management",
      url: "http://127.0.0.1:3100",
      httpOnly: true,
    })),
  );
  await page.goto("/login?mode=live");
  await expect(page.getByRole("radio")).toHaveCount(2);
  await page.getByRole("radio").last().check();
  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(/app\/resident$/);
  await page.reload();
  await page.goto("/login?mode=live");
  await expect(page).toHaveURL(/app\/resident$/);
  const response = await (await context.request.get("/api/contexts")).json();
  expect(response.data.selectedContext.contextCode).toBe("ctx_test_resident");
  expect(response.data.subscription.limits.units).toBe(24);
  const calls = await (await request.get(mockUrl + "/_test/requests")).json();
  expect(calls.filter((c: { method: string }) => c.method === "POST")).toHaveLength(1);
  for (const call of calls.filter((c: { method: string }) => c.method === "GET"))
    expect(call).toMatchObject({
      path: "/api/v1/contexts",
      body: null,
      authorization: "Bearer test-otp-token",
    });
});

test("staff and manager at one building stay separate and removed selections are ignored", async () => {
  const { readContextState } = await import("../src/types/building-context");
  const manager = {
    contextCode: "manager",
    mode: "MANAGEMENT",
    buildingId: "b",
    displayName: "مدیر",
    staffRoles: ["building_manager"],
  };
  const staff = { ...manager, contextCode: "staff", displayName: "پرسنل", staffRoles: ["staff"] };
  const data = {
    availableContexts: [manager, staff],
    selectedContext: staff,
    navigation: [
      {
        key: "building",
        children: [{ key: "details", icon: "house", route: "/app/building/info" }],
      },
    ],
  };
  const state = readContextState(data);
  expect(state?.availableContexts.map((c) => c.contextCode)).toEqual(["manager", "staff"]);
  expect(state?.selectedContext?.staffRoles).toEqual(["staff"]);
  expect(state?.navigation?.[0].children[0]).toMatchObject({
    icon: "house",
    route: "/app/building/info",
    enabled: true,
  });
  expect(readContextState({ ...data, availableContexts: [manager] })?.selectedContext).toBeNull();
  expect(readContextState({ ...data, availableContexts: [] })?.availableContexts).toEqual([]);
});
test("switching between manager buildings replaces the plan and menu in both directions", async ({
  page,
  context,
}) => {
  await context.addCookies([
    {
      name: "balkon_token",
      value: "test-multi-manager",
      url: "http://127.0.0.1:3100",
      httpOnly: true,
    },
  ]);
  await page.goto("/login?mode=live");
  const pick = async (index: number) => {
    await page.getByRole("radio").nth(index).check();
    await page.getByRole("button", { name: "تأیید ساختمان و ادامه" }).click();
  };
  await pick(0);
  const tickets = page
    .getByRole("navigation", { name: "منوی پنل" })
    .getByRole("button", { name: "درخواست‌ها" });
  await expect(tickets).toHaveAttribute("aria-haspopup", "dialog");
  await page.locator("#dashboard-context").click();
  await pick(1);
  await expect(page.locator("#dashboard-context")).toContainText("ساختمان دوم");
  await expect(tickets).not.toHaveAttribute("aria-haspopup", "dialog");
  await page.reload();
  await expect(tickets).not.toHaveAttribute("aria-haspopup", "dialog");
  await page.locator("#dashboard-context").click();
  await pick(0);
  await expect(tickets).toHaveAttribute("aria-haspopup", "dialog");
  await expect(page.getByText("ثبت هزینه", { exact: true })).toHaveCount(0);
});
test("invalid selection refreshes choices without retrying the POST", async ({ context, page }) => {
  await context.addCookies([
    { name: "balkon_token", value: "test-otp-token", url: "http://127.0.0.1:3100", httpOnly: true },
  ]);
  await page.goto("/login?mode=live");
  let attempts = 0;
  await page.route("**/api/contexts/select", async (route) => {
    if (++attempts === 1)
      return route.fulfill({
        status: 422,
        json: { success: false, message: "کد انتخاب معتبر نیست", data: null },
      });
    await route.continue();
  });
  await page.getByRole("radio").first().check();
  const submit = page.getByRole("button", { name: "تأیید ساختمان و ادامه" });
  const refreshed = page.waitForResponse((r) => r.url().endsWith("/api/contexts"));
  await submit.click();
  await refreshed;
  await expect(submit).toBeDisabled();
  expect(attempts).toBe(1);
  await page.getByRole("radio").last().check();
  await submit.click();
  await expect(page).toHaveURL(/app\/resident$/);
  expect(attempts).toBe(2);
});
