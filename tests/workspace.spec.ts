import { test, expect } from "@playwright/test";

const mockUrl = "http://127.0.0.1:3101";
test.beforeEach(async ({ request }) => {
  await request.post(`${mockUrl}/_test/reset`);
});

test("temporary demo entry validates the phone, requires a role and never requests OTP", async ({
  page,
  request,
}) => {
  const apiCalls: string[] = [];
  page.on("request", (req) => {
    if (new URL(req.url()).pathname.startsWith("/api/")) apiCalls.push(req.url());
  });
  await page.goto("/login");
  await expect(page.getByText("نسخهٔ آزمایشی", { exact: true })).toBeVisible();
  const phone = page.getByLabel("شماره موبایل", { exact: true });
  await phone.fill("0912");
  await page.getByRole("button", { name: "ادامه و انتخاب نقش", exact: true }).click();
  await expect(page.locator("#demo-mobile-error")).toBeVisible();
  await phone.fill("۰۹۱۲۳۴۵۶۷۸۹");
  await page.getByRole("button", { name: "ادامه و انتخاب نقش", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  const confirm = dialog.getByRole("button", { name: "تأیید نقش و ادامهٔ پیش‌نمایش" });
  await expect(confirm).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("radio", { name: /مدیر ساختمان/ }).check();
  await confirm.click();
  await expect(page).toHaveURL("/demo/manager");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("سلام، مهندس کاظمی");
  expect(apiCalls).toEqual([]);
  expect(await (await request.get(`${mockUrl}/_test/requests`)).json()).toEqual([]);
});

test("real routes support mobile navigation and resident context changes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/demo/manager");
  const nav = page.getByRole("navigation", { name: "پیمایش پایین صفحه" });
  await nav.getByRole("link", { name: "ساختمان", exact: true }).click();
  await expect(page).toHaveURL("/demo/manager/building");
  await expect(nav.getByRole("link", { name: "ساختمان", exact: true })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await page.getByLabel("ساختمان و نقش فعال").selectOption("tenant");
  await expect(page).toHaveURL("/demo/resident");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("سلام، مریم حسینی");
  await nav.getByRole("link", { name: "امور مالی", exact: true }).click();
  await expect(page).toHaveURL("/demo/resident/finance");
  await expect(page.getByText("مانده بدهی من · واحد ۵")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("ساختمان و نقش فعال")).toHaveValue("owner");
});

test("manager shortcuts open the matching section and drafts send no financial request", async ({
  page,
  request,
}) => {
  await page.goto("/demo/manager");
  await page.getByRole("link", { name: /ثبت هزینه جدید/ }).click();
  await expect(page).toHaveURL("/demo/manager/finance#expense-menu");
  const panel = page.locator("#expense-menu");
  await expect(panel).toHaveAttribute("open", "");
  await panel.getByLabel("عنوان", { exact: true }).fill("هزینه سرویس نمونه");
  await panel.getByLabel("مبلغ (تومان)").fill("250000");
  await panel.getByRole("button", { name: "پیش‌نمایش سند" }).click();
  await expect(panel.getByRole("status")).toContainText(
    "ذخیرهٔ سند و عملیات مالی واقعی هنوز فعال نیست",
  );
  expect(await (await request.get(`${mockUrl}/_test/requests`)).json()).toEqual([]);
});

test("setup supports sample download, file validation, backend review and keyboard dismissal", async ({
  page,
}) => {
  await page.request.post(`${mockUrl}/_test/tier/bronze`);
  await page.context().addCookies([
    {
      name: "balkon_token",
      value: "test-otp-token",
      url: "http://127.0.0.1:3100",
      httpOnly: true,
    },
  ]);
  await page.request.post("/api/contexts/select", { data: { contextCode: "ctx_test_management" } });
  await page.goto("/app/manager");
  const trigger = page
    .getByRole("button", { name: /اطلاعات ساختمان را یک‌جا وارد کنید/ })
    .filter({ visible: true });
  await trigger.click();
  const dialog = page.getByRole("dialog");
  const downloadPromise = page.waitForEvent("download");
  await dialog.getByRole("button", { name: "دانلود فایل نمونه" }).click();
  expect((await downloadPromise).suggestedFilename()).toBe("residents-template.csv");
  const input = dialog.getByLabel("فایل اطلاعات ساختمان");
  await input.setInputFiles({ name: "bad.txt", mimeType: "text/plain", buffer: Buffer.from("no") });
  await expect(dialog.getByRole("alert")).toContainText("فایل CSV یا اکسل انتخاب کنید");
  await input.setInputFiles({
    name: "building.csv",
    mimeType: "text/csv",
    buffer: Buffer.from('\uFEFFنام,واحد\r\n"ساختمان، الماس",3\r\n"نام ""نمونه""",5'),
  });
  await dialog.getByRole("button", { name: "ارسال و بررسی فایل", exact: true }).click();
  await expect(dialog.getByRole("heading", { name: "فایل بررسی شد" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test("demo ticket creation persists across routes and remains scoped to the resident unit", async ({
  page,
}) => {
  await page.goto("/demo/resident/tickets");
  await page.getByRole("button", { name: "درخواست جدید", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("موضوع درخواست").fill("تست روشنایی واحد من");
  await dialog.getByLabel("توضیحات").fill("چراغ طبقه نیاز به تعویض دارد.");
  await dialog.getByRole("button", { name: "ثبت درخواست نمایشی" }).click();
  await expect(page.getByText("تست روشنایی واحد من", { exact: true })).toBeVisible();
  await page
    .getByRole("navigation", { name: "منوی اصلی پنل" })
    .getByRole("link", { name: "خانه", exact: true })
    .click();
  await expect(page.getByText("تست روشنایی واحد من", { exact: true })).toBeVisible();
  await page.getByLabel("ساختمان و نقش فعال").selectOption("tenant");
  await expect(page.getByText("تست روشنایی واحد من", { exact: true })).toHaveCount(0);
  await page.getByLabel("ساختمان و نقش فعال").selectOption("manager");
  await page
    .getByRole("navigation", { name: "منوی اصلی پنل" })
    .getByRole("link", { name: /درخواست‌ها/ })
    .click();
  const ticket = page.locator("details").filter({ hasText: "تست روشنایی واحد من" });
  await ticket.locator("summary").click();
  await ticket.getByRole("combobox").selectOption("بسته شده");
  await page.getByRole("button", { name: "بسته شده", exact: true }).click();
  await expect(ticket).toBeVisible();
});

test("unit search handles Persian digits and occupancy filters", async ({ page }) => {
  await page.goto("/demo/manager/building#units-menu");
  const tableRegion = page.getByRole("region", { name: "جدول واحدها، قابل پیمایش افقی" });
  await page.getByLabel("جستجوی واحد یا ساکن").fill("مریم");
  await expect(tableRegion.getByRole("row")).toHaveCount(2);
  await expect(tableRegion.getByText("مریم حسینی")).toBeVisible();
  await page.getByLabel("جستجوی واحد یا ساکن").fill("۲۴");
  await expect(tableRegion.getByText("واحد ۲۴", { exact: true })).toBeVisible();
  await page.getByLabel("جستجوی واحد یا ساکن").fill("");
  await page.getByRole("button", { name: "خالی", exact: true }).click();
  await expect(tableRegion.getByRole("row")).toHaveCount(7);
});

test("all workspace pages fit phone, tablet and desktop without browser errors", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const role of ["manager", "resident"]) {
      for (const section of ["", "/building", "/finance", "/tickets", "/more"]) {
        const response = await page.goto(`/demo/${role}${section}`);
        expect(response?.ok()).toBe(true);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
          true,
        );
        if (!section && [390, 1440].includes(width)) {
          await page.evaluate(() => document.fonts.ready);
          await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
          await page.screenshot({
            path: testInfo.outputPath(`${role}-${width}.png`),
            fullPage: true,
          });
        }
      }
    }
  }
  expect(errors).toEqual([]);
});
