import { expect, test, type BrowserContext } from "@playwright/test";

const backend = "http://127.0.0.1:3101";
const route = "/api/buildings/current?contextCode=ctx_test_management";
async function select(context: BrowserContext, tier = "bronze") {
  await context.request.post(`${backend}/_test/reset`);
  await context.request.post(`${backend}/_test/tier/${tier}`);
  await context.addCookies([
    { name: "balkon_token", value: "test-otp-token", url: "http://127.0.0.1:3100", httpOnly: true },
  ]);
  await context.request.post("/api/contexts/select", {
    data: { contextCode: "ctx_test_management" },
  });
}

test("the basic plan receives the building profile without supplementary or unit details", async ({
  context,
  page,
}) => {
  await select(context, "basic");
  const response = await context.request.get(route);
  expect(response.status()).toBe(200);
  const { data } = await response.json();
  expect(data.name).toBe("ساختمان نمونه");
  expect(data.details).toBeNull();
  expect(data.schematic).toBeNull();
  expect(data.canViewAdditionalDetails).toBe(false);
  expect(data.provinceId).toBeUndefined();
  expect(JSON.stringify(data)).not.toContain("totalLandArea");
  const forced = await context.request.get(`${route}&includeDetails=true`);
  expect((await forced.json()).data.details).toBeNull();
  await page.goto("/app/manager");
  await page
    .getByRole("navigation", { name: "منوی پنل" })
    .getByRole("button", { name: "ساختمان", exact: true })
    .click();
  const profile = page.getByRole("region", { name: "مشخصات ساختمان", exact: true });
  await expect(profile).toContainText("ساختمان نمونه");
  await expect(profile.getByRole("button", { name: "مشخصات تکمیلی" })).toBeDisabled();
  await expect(profile).toContainText("نیازمند اشتراک فعال طرح برنزی و بالاتر");
  await expect(profile).not.toContainText("تعداد آسانسورها");
});

test("bronze with a disabled backend feature shows an access explanation instead of an upgrade prompt", async ({
  context,
  page,
}) => {
  await select(context);
  await context.request.post(`${backend}/_test/building-feature/denied`);
  await page.goto("/app/manager");
  await page
    .getByRole("navigation", { name: "منوی پنل" })
    .getByRole("button", { name: "ساختمان", exact: true })
    .click();
  const profile = page.getByRole("region", { name: "مشخصات ساختمان", exact: true });
  await expect(profile.getByRole("button", { name: "مشخصات تکمیلی" })).toBeDisabled();
  await expect(profile).toContainText("نمایش مشخصات تکمیلی برای این ساختمان فعال نشده است.");
  await expect(profile).not.toContainText("نیازمند اشتراک");
  await expect(page.getByRole("region", { name: "شماتیک ساختمان", exact: true })).toContainText(
    "نمایش شماتیک ساختمان برای دسترسی فعلی شما فعال نیست.",
  );
});

test("an explicit feature denial or expiry still protects supplementary information", async ({
  context,
}) => {
  await select(context);
  for (const feature of ["denied", "expired"]) {
    await context.request.post(`${backend}/_test/building-feature/${feature}`);
    const response = await context.request.get(route);
    expect(response.status()).toBe(200);
    const { data } = await response.json();
    expect(data.canViewAdditionalDetails).toBe(false);
    expect(data.details).toBeNull();
    expect(data.schematic).toBeNull();
  }
});

test("the separate building schematic uses its own option instead of supplementary or unit-detail access", async ({
  context,
  page,
}) => {
  await select(context);
  await context.request.post(`${backend}/_test/building-feature/schematic-only`);
  const { data } = await (await context.request.get(route)).json();
  expect(data.details).toBeNull();
  expect(data.schematic).toHaveLength(5);
  await page.goto("/app/manager");
  await page
    .getByRole("navigation", { name: "منوی پنل" })
    .getByRole("button", { name: "ساختمان", exact: true })
    .click();
  const profile = page.getByRole("region", { name: "مشخصات ساختمان", exact: true });
  await expect(profile.getByRole("button", { name: "مشخصات تکمیلی" })).toBeDisabled();
  await expect(profile.getByRole("region", { name: "شماتیک ساختمان", exact: true })).toHaveCount(0);
  const schematic = page.getByRole("region", { name: "شماتیک ساختمان", exact: true });
  await expect(schematic.getByRole("listitem")).toHaveCount(5);
  await expect(schematic.getByRole("listitem", { name: "واحد ۱۰۱", exact: true })).toContainText(
    "مستأجر",
  );
  await expect(schematic.getByRole("listitem", { name: "واحد ۱۰۲", exact: true })).toContainText(
    "خالی",
  );
  await expect(schematic.getByRole("listitem", { name: "واحد ۲۲۱", exact: true })).toContainText(
    "مالک",
  );
});

test("the backend schematic option can be disabled while supplementary information remains available", async ({
  context,
  page,
}) => {
  await select(context);
  await context.request.post(`${backend}/_test/building-feature/schematic-disabled`);
  const { data } = await (await context.request.get(route)).json();
  expect(data.schematic).toBeNull();
  expect(data.canViewAdditionalDetails).toBe(true);
  await page.goto("/app/manager");
  await page
    .getByRole("navigation", { name: "منوی پنل" })
    .getByRole("button", { name: "ساختمان", exact: true })
    .click();
  await expect(page.getByRole("button", { name: "مشخصات تکمیلی", exact: true })).toBeEnabled();
  const schematic = page.getByRole("region", { name: "شماتیک ساختمان", exact: true });
  await expect(schematic).toContainText("نمایش شماتیک ساختمان برای دسترسی فعلی شما فعال نیست.");
  await expect(schematic.getByRole("listitem")).toHaveCount(0);
});

test("an unavailable schematic stays distinct from a genuinely empty building and shares the profile request", async ({
  context,
  page,
}) => {
  await select(context);
  for (const scenario of ["no-schematic", "empty-building"]) {
    await context.request.post(`${backend}/_test/current-building/${scenario}`);
    await page.goto("/app/manager");
    await page
      .getByRole("navigation", { name: "منوی پنل" })
      .getByRole("button", { name: "ساختمان", exact: true })
      .click();
    const schematic = page.getByRole("region", { name: "شماتیک ساختمان", exact: true });
    await expect(schematic).toContainText(
      scenario === "no-schematic"
        ? "اطلاعات شماتیک ساختمان هنوز در دسترس نیست."
        : "هنوز واحدی برای این ساختمان ثبت نشده است.",
    );
    await expect(schematic.getByRole("listitem")).toHaveCount(0);
    if (scenario === "no-schematic") await expect(schematic).not.toContainText("۰ واحد");
    const calls = await (
      await context.request.get(`${backend}/_test/current-building-calls`)
    ).json();
    expect(calls).toHaveLength(1);
  }
});

test("bronze profile, zero values and the real schematic render in both themes and responsive widths", async ({
  context,
  page,
}, testInfo) => {
  await select(context);
  await page.goto("/app/manager");
  await page
    .getByRole("navigation", { name: "منوی پنل" })
    .getByRole("button", { name: "ساختمان", exact: true })
    .click();
  const profile = page.getByRole("region", { name: "مشخصات ساختمان", exact: true });
  await expect(profile).toContainText("ساختمان نمونه");
  await expect(profile).toContainText("خیابان نمونه");
  await expect(profile).not.toContainText("تعداد آسانسورها");
  const schematic = page.getByRole("region", { name: "شماتیک ساختمان", exact: true });
  await expect(schematic.getByRole("listitem")).toHaveCount(5);
  await expect(schematic.getByRole("region", { name: "بلوک ۳", exact: true })).toContainText(
    "طبقه ۱",
  );
  for (const dark of [false, true]) {
    if (dark) await page.getByRole("button", { name: "فعال کردن حالت تیره" }).click();
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      const bounds = await schematic.boundingBox();
      expect(bounds).not.toBeNull();
      expect(bounds!.width).toBeLessThanOrEqual(width);
      await profile.getByRole("button", { name: "مشخصات تکمیلی" }).click();
      const dialog = page.getByRole("dialog", { name: "مشخصات تکمیلی ساختمان", exact: true });
      await expect(dialog.getByText("تعداد آسانسورها").locator("..")).toContainText("۰");
      await expect(dialog.getByText("تعداد واحدها").locator("..")).toContainText("۵");
      await expect(dialog).not.toContainText("ناشناس");
      await expect(dialog).not.toContainText("مساحت زمین");
      expect(await dialog.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(
        true,
      );
      await page.keyboard.press("Escape");
      if (width === 390 || width === 1440) {
        await schematic.screenshot({
          path: testInfo.outputPath(`schematic-${dark ? "dark" : "light"}-${width}.png`),
        });
        await page.screenshot({
          path: testInfo.outputPath(`building-${dark ? "dark" : "light"}-${width}.png`),
          fullPage: true,
        });
      }
    }
  }
});

test("supplementary information can be edited as an unsaved draft without changing real building data", async ({
  context,
  page,
}) => {
  await select(context);
  const mutations: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/buildings/") && request.method() !== "GET")
      mutations.push(request.url());
  });
  await page.goto("/app/manager");
  await page
    .getByRole("navigation", { name: "منوی پنل" })
    .getByRole("button", { name: "ساختمان", exact: true })
    .click();
  for (const dark of [false, true]) {
    if (dark) await page.getByRole("button", { name: "فعال کردن حالت تیره" }).click();
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.getByRole("button", { name: "مشخصات تکمیلی", exact: true }).click();
      const dialog = page.getByRole("dialog", { name: "مشخصات تکمیلی ساختمان", exact: true });
      await dialog.getByRole("button", { name: "ویرایش مشخصات", exact: true }).click();
      await expect(dialog.getByLabel("تعداد واحدها", { exact: true })).toHaveValue("5");
      await expect(dialog.getByLabel("تعداد آسانسورها", { exact: true })).toHaveValue("0");
      await expect(dialog.getByLabel("مساحت زمین", { exact: false })).toHaveValue("");
      await dialog.getByLabel("تعداد واحدها", { exact: true }).fill("۱۲");
      await dialog.getByLabel("تعداد آسانسورها", { exact: true }).fill("-1");
      await expect(dialog.getByLabel("تعداد آسانسورها", { exact: true })).toHaveAttribute(
        "aria-invalid",
        "true",
      );
      await expect(
        dialog.getByRole("button", { name: "ذخیره تغییرات (به‌زودی)", exact: true }),
      ).toBeDisabled();
      expect(await dialog.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(
        true,
      );
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      await dialog.getByRole("button", { name: "لغو ویرایش", exact: true }).click();
      await expect(dialog.getByText("تعداد واحدها").locator("..")).toContainText("۵");
      await dialog.getByRole("button", { name: "ویرایش مشخصات", exact: true }).click();
      await expect(dialog.getByLabel("تعداد واحدها", { exact: true })).toHaveValue("5");
      await page.keyboard.press("Escape");
    }
  }
  expect(mutations).toEqual([]);
});

test("authentication, context binding and upstream failures are enforced", async ({ context }) => {
  expect((await context.request.get(route)).status()).toBe(401);
  await select(context);
  expect((await context.request.get("/api/buildings/current?contextCode=wrong")).status()).toBe(
    403,
  );
  expect(
    await (await context.request.get(`${backend}/_test/current-building-calls`)).json(),
  ).toEqual([]);
  await context.request.post(`${backend}/_test/tier/expired`);
  expect((await (await context.request.get(route)).json()).data.details).toBeNull();
  await context.request.post(`${backend}/_test/tier/bronze`);
  for (const scenario of ["failure", "malformed", "wrong-building"]) {
    await context.request.post(`${backend}/_test/current-building/${scenario}`);
    const response = await context.request.get(route);
    expect(response.status()).toBeGreaterThanOrEqual(500);
    expect((await response.json()).success).toBe(false);
  }
  await context.request.post(`${backend}/_test/current-building/normal`);
  const response = await context.request.get(route);
  expect(response.status()).toBe(200);
  expect(response.headers()["cache-control"]).toContain("no-store");
  const calls = await (await context.request.get(`${backend}/_test/current-building-calls`)).json();
  expect(calls.at(-1)).toEqual({
    authorization: "Bearer test-otp-token",
    contextCode: "ctx_test_management",
  });
});

test("a failed profile can be retried and registered contact details are actionable", async ({
  context,
  page,
}) => {
  await select(context);
  await context.request.post(`${backend}/_test/current-building/failure`);
  await page.goto("/app/manager");
  await page
    .getByRole("navigation", { name: "منوی پنل" })
    .getByRole("button", { name: "ساختمان", exact: true })
    .click();
  await expect(
    page.getByRole("alert", { name: "خطا در دریافت مشخصات ساختمان", exact: true }),
  ).toContainText("سرویس موقتاً در دسترس نیست");
  const schematic = page.getByRole("region", { name: "شماتیک ساختمان", exact: true });
  await expect(schematic.getByRole("alert")).toContainText("سرویس موقتاً در دسترس نیست");
  await expect(schematic).not.toContainText("۰ واحد");
  await context.request.post(`${backend}/_test/current-building/contact`);
  await page.getByRole("button", { name: "تلاش دوباره", exact: true }).click();
  const profile = page.getByRole("region", { name: "مشخصات ساختمان", exact: true });
  await expect(profile.getByRole("link", { name: /تماس با ساختمان/ })).toHaveAttribute(
    "href",
    "tel:02112345678",
  );
  await expect(profile).toContainText("1234567890");
  await expect(schematic.getByRole("listitem")).toHaveCount(5);
});
