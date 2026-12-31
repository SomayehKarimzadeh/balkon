import { expect, test } from "@playwright/test";
const backend = "http://127.0.0.1:3101";
const input = {
  fullName: "متقاضی آزمون",
  mobile: "۰۹۱۲۳۴۵۶۷۸۲",
  building: "ساختمان آزمون",
  position: "عضو هیئت‌مدیره",
  address: "نشانی آزمون",
  requestForAdvice: true,
};

test("anonymous public submission sends the six contract fields without a token, once, and shows confirmed success", async ({
  context,
  page,
}) => {
  await context.request.post(`${backend}/_test/reset`);
  await context.request.post(`${backend}/_test/admin/scenario/request-slow`);
  await page.goto("/#building-request");
  const form = page.getByRole("form", { name: "درخواست راه‌اندازی ساختمان" });
  await form.getByLabel("نام و نام خانوادگی", { exact: true }).fill(input.fullName);
  await form.getByLabel("شماره موبایل", { exact: true }).fill(input.mobile);
  await form.getByLabel("نام ساختمان", { exact: true }).fill(input.building);
  await form.getByLabel("نقش شما در ساختمان", { exact: true }).selectOption(input.position);
  await form.getByLabel("نشانی ساختمان (اختیاری)", { exact: true }).fill(input.address);
  await form.getByRole("checkbox").check();
  await form.getByRole("button", { name: "ارسال درخواست", exact: true }).click();
  await expect(
    form.getByRole("button", { name: "در حال ارسال درخواست…", exact: true }),
  ).toBeDisabled();
  await expect(
    page.getByRole("heading", { name: "درخواست شما ثبت شد", exact: true }),
  ).toBeVisible();
  const calls = await (await context.request.get(`${backend}/_test/admin/requests`)).json();
  const posts = calls.filter((call: { method: string }) => call.method === "POST");
  expect(posts).toHaveLength(1);
  expect(posts[0]).toMatchObject({
    path: "/api/v1/building_request",
    authorization: null,
    body: { ...input, mobile: "09123456782" },
  });
  expect(Object.keys(posts[0].body)).toHaveLength(6);
  expect((await context.request.get("/api/building-requests")).status()).toBe(405);
  expect((await context.request.get("/api/admin/building-requests")).status()).toBe(401);
});

test("public form validation and rejected or uncertain responses never report success and preserve the form", async ({
  context,
  page,
}) => {
  await context.request.post(`${backend}/_test/reset`);
  expect(
    (
      await context.request.post("/api/building-requests", { data: { ...input, mobile: "bad" } })
    ).status(),
  ).toBe(422);
  expect(
    (
      await context.request.post("/api/building-requests", {
        headers: { Origin: "https://elsewhere.example" },
        data: input,
      })
    ).status(),
  ).toBe(403);
  await context.request.post(`${backend}/_test/admin/scenario/request-create-failure`);
  await page.goto("/#building-request");
  const form = page.getByRole("form", { name: "درخواست راه‌اندازی ساختمان" });
  await form.getByLabel("نام و نام خانوادگی", { exact: true }).fill(input.fullName);
  await form.getByLabel("شماره موبایل", { exact: true }).fill(input.mobile);
  await form.getByLabel("نام ساختمان", { exact: true }).fill(input.building);
  await form.getByRole("button", { name: "ارسال درخواست", exact: true }).click();
  await expect(form.getByRole("alert")).toContainText("نتیجه ارسال مشخص نشد");
  await expect(form.getByRole("alert")).not.toContainText("Private");
  await expect(form.getByLabel("نام ساختمان", { exact: true })).toHaveValue(input.building);
  await expect(page.getByRole("heading", { name: "درخواست شما ثبت شد", exact: true })).toHaveCount(
    0,
  );
  await context.request.post(`${backend}/_test/admin/scenario/request-create-rejected`);
  await form.getByRole("button", { name: "ارسال درخواست", exact: true }).click();
  await expect(form.getByRole("alert")).toContainText("اطلاعات متقاضی پذیرفته نشد");
});

test("public inquiry fits representative mobile and desktop widths in both themes", async ({
  page,
}, testInfo) => {
  await page.goto("/#building-request");
  const section = page.locator("#building-request");
  for (const dark of [false, true]) {
    await page.evaluate(
      (dark) => (document.documentElement.dataset.theme = dark ? "dark" : "light"),
      dark,
    );
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      expect(await section.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(
        true,
      );
      if (width === 390 || width === 1440)
        await section.screenshot({
          path: testInfo.outputPath(`inquiry-${dark ? "dark" : "light"}-${width}.png`),
          animations: "disabled",
        });
    }
  }
});

test("public inquiry accepts the three required fields and nullable optional values", async ({
  context,
  page,
}) => {
  await context.request.post(`${backend}/_test/reset`);
  const required = { fullName: input.fullName, mobile: input.mobile, building: input.building };
  expect((await context.request.post("/api/building-requests", { data: required })).status()).toBe(
    201,
  );
  expect(
    (
      await context.request.post("/api/building-requests", {
        data: { ...required, position: null, address: null, requestForAdvice: null },
      })
    ).status(),
  ).toBe(201);
  expect(
    (
      await context.request.post("/api/building-requests", {
        data: {
          ...required,
          fullName: "ن".repeat(50),
          building: "ب".repeat(100),
          position: "م".repeat(50),
          address: "ش".repeat(300),
          requestForAdvice: false,
        },
      })
    ).status(),
  ).toBe(201);
  const calls = await (await context.request.get(`${backend}/_test/admin/requests`)).json();
  expect(calls).toHaveLength(3);
  expect(
    calls.every(
      (call: { path: string; authorization: string | null }) =>
        call.path === "/api/v1/building_request" && call.authorization === null,
    ),
  ).toBe(true);
  await page.goto("/#building-request");
  const form = page.getByRole("form", { name: "درخواست راه‌اندازی ساختمان" });
  await expect(form.getByLabel("نام و نام خانوادگی", { exact: true })).toHaveAttribute(
    "maxlength",
    "50",
  );
  await expect(form.getByLabel("نام ساختمان", { exact: true })).toHaveAttribute("maxlength", "100");
  await expect(form.getByLabel("نشانی ساختمان (اختیاری)", { exact: true })).toHaveAttribute(
    "maxlength",
    "300",
  );
  await expect(form.locator("[required]")).toHaveCount(3);
});

test("invalid field lengths, missing required fields and non-boolean advice are rejected before contacting the backend", async ({
  context,
}) => {
  await context.request.post(`${backend}/_test/reset`);
  for (const [field, max] of [
    ["fullName", 50],
    ["building", 100],
    ["position", 50],
    ["address", 300],
  ] as const) {
    const response = await context.request.post("/api/building-requests", {
      data: { ...input, [field]: "ن".repeat(max + 1) },
    });
    expect(response.status()).toBe(422);
    expect((await response.json()).message).toContain("حداکثر");
  }
  for (const field of ["fullName", "mobile", "building"] as const) {
    const missing: Record<string, unknown> = { ...input };
    delete missing[field];
    expect((await context.request.post("/api/building-requests", { data: missing })).status()).toBe(
      422,
    );
    expect(
      (
        await context.request.post("/api/building-requests", { data: { ...input, [field]: "   " } })
      ).status(),
    ).toBe(422);
  }
  expect(
    (
      await context.request.post("/api/building-requests", {
        data: { ...input, requestForAdvice: "yes" },
      })
    ).status(),
  ).toBe(422);
  expect(await (await context.request.get(`${backend}/_test/admin/requests`)).json()).toEqual([]);
});
