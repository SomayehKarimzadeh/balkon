import { expect, test } from "@playwright/test";
import { persianDateToGregorian } from "../src/lib/persian-date";

test("Persian dates preserve actual days, Persian digits and leap-day validity", () => {
  expect(persianDateToGregorian("۱۴۰۵/۰۱/۰۱")).toBe("2026-03-21");
  expect(persianDateToGregorian("1405/07/10")).toBe("2026-10-02");
  expect(persianDateToGregorian("١٤٠٥/٠٨/٠٩")).toBe("2026-10-31");
  expect(persianDateToGregorian("1403/12/30")).toBe("2025-03-20");
  for (const invalid of ["", "1404/12/30", "1405/07/31", "1405/00/10", "word", "1405/01/00"])
    expect(persianDateToGregorian(invalid)).toBeNull();
});

test("public, login, admin and preview pages inherit Persian RTL at required widths", async ({
  page,
}) => {
  for (const url of ["/", "/login?mode=live", "/admin/login", "/demo/manager", "/offline.html"]) {
    await page.goto(url);
    await expect(page.locator("html")).toHaveAttribute("lang", "fa");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("body")).toHaveCSS("direction", "rtl");
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        `${url}, ${width}`,
      ).toBe(true);
    }
  }
});

test("financial report dates are entered in Persian while the API receives Gregorian dates", async ({
  context,
  page,
}) => {
  await context.request.post("http://127.0.0.1:3101/_test/reset");
  await context.request.post("http://127.0.0.1:3101/_test/tier/bronze");
  await context.addCookies([
    { name: "balkon_token", value: "test-otp-token", url: "http://127.0.0.1:3100", httpOnly: true },
  ]);
  await context.request.post("/api/contexts/select", {
    data: { contextCode: "ctx_test_management" },
  });
  await page.goto("/app/manager");
  await page
    .getByRole("navigation", { name: "منوی پنل" })
    .getByRole("button", { name: "امور مالی", exact: true })
    .click();
  await page.getByRole("button", { name: "مشاهده جزئیات مالی", exact: true }).click();
  const region = page.getByRole("region", { name: "تنظیم بازه گزارش", exact: true });
  const start = region.getByLabel("شروع (شمسی)", { exact: true });
  await start.fill("۱۴۰۵/۰۷/۳۱");
  await region.getByRole("button", { name: "نمایش گزارش", exact: true }).click();
  await expect(start).toHaveAttribute("aria-invalid", "true");
  await start.fill("۱۴۰۵/۰۷/۱۰");
  await region.getByLabel("پایان (شمسی)", { exact: true }).fill("۱۴۰۵/۰۸/۰۹");
  const requested = page.waitForRequest((request) => {
    const url = new URL(request.url());
    return (
      url.pathname === "/api/finance/dashboard/summary" &&
      url.searchParams.get("fromDate") === "2026-10-02" &&
      url.searchParams.get("toDate") === "2026-10-31"
    );
  });
  await region.getByRole("button", { name: "نمایش گزارش", exact: true }).click();
  expect((await requested).method()).toBe("GET");
  await expect(region).toContainText("مهر");
  await expect(region).not.toContainText("2026-10-02");
});
