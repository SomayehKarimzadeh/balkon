import { expect, test, type Page } from "@playwright/test";

const backend = "http://127.0.0.1:3101";
const contextQuery = "contextCode=ctx_test_management";
async function enter(page: Page, scenario = "live") {
  await page.request.post(`${backend}/_test/reset`);
  await page.request.post(`${backend}/_test/tier/bronze`);
  await page.request.post(`${backend}/_test/dashboard-guide/${scenario}`);
  await page.context().addCookies([
    {
      name: "balkon_token",
      value: "test-otp-token",
      url: "http://127.0.0.1:3100",
      httpOnly: true,
    },
  ]);
  await page.goto("/login?mode=live");
  await page.getByRole("radio").first().check();
  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(/app\/manager$/);
  await page.getByText("آمار و جزئیات بیشتر ساختمان", { exact: false }).click();
  await page.getByText("جزئیات بدهکاران شارژ", { exact: true }).click();
  await page.getByText("جزئیات درخواست‌های باز", { exact: true }).click();
}
test("real report fields preserve commitments, exact amounts and null visibility", async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await enter(page);
  const hero = page.getByRole("region", { name: "جزئیات مانده و تعهدات" });
  await expect(hero).toContainText("۶۲٬۵۰۰٬۰۰۰");
  await expect(hero).toContainText("۲۰٬۰۰۰٬۰۰۰");
  await expect(hero).not.toContainText("۴۲٬۵۰۰٬۰۰۰");
  const home = page.getByRole("region", { name: "خلاصه خانه مدیر", exact: true });
  for (const title of [
    "موجودی ساختمان",
    "مطالبات از واحدها",
    "شارژهای دوره",
    "وضعیت واحدها",
    "افراد ساختمان",
    "گردش پول در دوره",
  ]) {
    await expect(home.getByRole("heading", { name: title, exact: true }).last()).toBeVisible();
  }
  await expect(home.getByRole("region", { name: "مطالبات از واحدها" })).toContainText("۲۴٬۵۰۰٬۰۰۰");
  await expect(home.getByRole("region", { name: "شارژهای دوره" })).toContainText("۳۶٬۰۰۰٬۰۰۰");
  await expect(home.getByRole("region", { name: "گردش پول در دوره" })).toContainText("−۵٬۵۰۰٬۰۰۰");
  await expect(home).not.toContainText("/api/v1");
  const homeDebtors = home.getByRole("region", { name: "بدهکاران واقعی شارژ" });
  const homeRequests = page.getByRole("region", { name: "درخواست‌های باز واقعی" });
  await expect(homeDebtors).toContainText(BigInt("9007199254740993123").toLocaleString("fa-IR"));
  await expect(homeRequests).toContainText("۴ از ۴");
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    if (width < 1024) {
      await expect(homeDebtors.getByRole("list")).toBeVisible();
      await expect(homeRequests.getByRole("listitem")).toHaveCount(4);
      await expect(homeRequests.getByRole("table")).toHaveCount(0);
    } else {
      await expect(homeDebtors.getByRole("table")).toBeVisible();
      await expect(homeRequests.getByRole("row")).toHaveCount(5);
    }
    if (width === 390 || width === 1440)
      await page.screenshot({
        path: testInfo.outputPath(`home-cards-${width}.png`),
        fullPage: true,
      });
  }
  await expect(page.getByText("واحدهای خالی قطعی").locator("..")).toContainText("۳");
  const nav = page.getByRole("navigation", { name: "منوی پنل" });
  await nav.getByRole("button", { name: "امور مالی", exact: true }).click();
  const finance = page.getByRole("region", { name: "خلاصه مالی", exact: true });
  await finance.getByRole("button", { name: "مشاهده جزئیات مالی" }).click();
  await expect(finance.getByText("خالص گردش پول", { exact: true }).locator("..")).toContainText(
    "‎−۵٬۵۰۰٬۰۰۰".replace("‎", ""),
  );
  const debts = page.getByRole("region", { name: "بدهکاران واقعی شارژ" });
  await expect(debts).toContainText(BigInt("9007199254740993123").toLocaleString("fa-IR"));
  await expect(debts).toContainText("۸");
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
  await page.request.post(`${backend}/_test/dashboard-guide/null`);
  await page.reload();
  await nav.getByRole("button", { name: "امور مالی", exact: true }).click();
  await expect(page.getByRole("region", { name: "خلاصه مالی" })).toContainText("۰");
  await expect(page.getByText("بدهی واحدها", { exact: true })).toHaveCount(0);
});

test("an invalid backend registration date never appears as Invalid Date or NaN", async ({
  page,
}) => {
  await enter(page, "invalid-date");
  const requests = page.getByRole("region", { name: "درخواست‌های باز واقعی" });
  await expect(requests).toContainText("اطلاعات دریافت نشد");
  await expect(requests).not.toContainText("Invalid Date");
  await expect(requests).not.toContainText("NaN");
  const response = await page.request.get(`/api/dashboard/requests?${contextQuery}`);
  expect(response.status()).toBe(502);
});
test("pagination and cheque failures never produce partial totals", async ({ page }) => {
  await enter(page);
  let response = await page.request.get(`/api/dashboard/cheques?${contextQuery}`);
  expect(response.ok()).toBe(true);
  let data = await response.json();
  expect(data.ranges).toHaveLength(3);
  for (const range of data.ranges) {
    expect(range.count).toBe(2);
    expect(range.amount).toBe("5000000");
  }
  await page.request.post(`${backend}/_test/dashboard-guide/partial`);
  response = await page.request.get(`/api/dashboard/cheques?${contextQuery}`);
  data = await response.json();
  expect(data.ranges[0].status).toBe("unknown");
  expect(data.ranges[0].amount).toBeUndefined();
  expect(data.ranges[1].amount).toBe("5000000");
  expect((await page.request.get("/api/dashboard/cheques?contextCode=other")).status()).toBe(403);
});
test("requests merge both statuses and keep the oldest date independent of priority", async ({
  page,
}) => {
  await enter(page);
  const section = page.getByRole("region", { name: "درخواست‌های باز واقعی" });
  await expect(section).toContainText("۷ روز از ثبت");
  await section.getByRole("button", { name: "فقط اولویت بالا" }).click();
  await expect(section).toContainText("۷ روز از ثبت");
  const response = await page.request.get(`/api/dashboard/requests?${contextQuery}`);
  const data = await response.json();
  expect(data.items).toHaveLength(4);
  expect(data.items.at(-1).id).toBe("in_progress-2");
  await page.request.post(`${backend}/_test/dashboard-guide/null`);
  const denied = await page.request.get(`/api/dashboard/requests?${contextQuery}`);
  expect(denied.status()).toBe(403);
  const calls = await (await page.request.get(`${backend}/_test/dashboard-guide-calls`)).json();
  expect(calls.some((call: { path: string }) => call.path === "/api/v1/tickets")).toBe(false);
});
