import { expect, test, type BrowserContext, type Page } from "@playwright/test";

const labels = [
  "مشخصات ساختمان",
  "بلوک‌ها و طبقات",
  "واحدها و ساکنان",
  "پارکینگ و خودروها",
  "فضاها و امکانات",
];

async function openBuilding(context: BrowserContext, page: Page) {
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
    .getByRole("button", { name: "ساختمان", exact: true })
    .click();
}

test("building sections keep the real profile and clearly separate unfinished previews without sending changes", async ({
  context,
  page,
}) => {
  const buildingRequests: { path: string; method: string }[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.pathname.startsWith("/api/buildings/"))
      buildingRequests.push({ path: url.pathname, method: request.method() });
  });
  await openBuilding(context, page);
  const tabs = page.getByRole("tablist", { name: "بخش‌های ساختمان" });
  await expect(tabs.getByRole("tab")).toHaveText(labels);
  await expect(page.getByRole("region", { name: "مشخصات ساختمان", exact: true })).toContainText(
    "ساختمان نمونه",
  );
  await expect(
    page.getByRole("region", { name: "شماتیک ساختمان", exact: true }).getByRole("listitem"),
  ).toHaveCount(5);
  for (const label of labels.slice(1)) {
    const tab = tabs.getByRole("tab", { name: label, exact: true });
    await tab.click();
    await expect(tab).toHaveAttribute("aria-selected", "true");
    await expect(tab).toHaveCSS("background-color", "rgb(18, 59, 99)");
    await expect(tab).toHaveCSS("color", "rgb(255, 255, 255)");
    const panel = page.getByRole("tabpanel");
    await expect(panel).toHaveCount(1);
    await expect(panel.getByText("پیش‌نمایش این بخش", { exact: true })).toBeVisible();
    await expect(panel.getByRole("searchbox")).toBeDisabled();
    await expect(panel.getByRole("button", { name: /^افزودن/ })).toBeDisabled();
    await expect(panel).not.toContainText("ساختمان نمونه");
    await expect(panel).not.toContainText("تابلوی اعلانات آزمایشی");
    await expect(panel).not.toContainText("۰ واحد");
    expect(await page.locator(`[id="${await tab.getAttribute("aria-controls")}"]`).count()).toBe(1);
  }
  expect(buildingRequests.length).toBeGreaterThan(0);
  expect(
    buildingRequests.every(
      ({ path, method }) => path === "/api/buildings/current" && method === "GET",
    ),
  ).toBe(true);
  await tabs.getByRole("tab", { name: labels[0], exact: true }).click();
  await page.getByRole("button", { name: "مشخصات تکمیلی", exact: true }).click();
  await expect(
    page.getByRole("dialog", { name: "مشخصات تکمیلی ساختمان", exact: true }),
  ).toContainText("تعداد آسانسورها");
});

test("building navigation supports RTL keyboard movement and the people and parking selectors work", async ({
  context,
  page,
}) => {
  await openBuilding(context, page);
  const tabs = page.getByRole("tablist", { name: "بخش‌های ساختمان" });
  await tabs.getByRole("tab").first().focus();
  await page.keyboard.press("ArrowLeft");
  await expect(tabs.getByRole("tab", { name: labels[1], exact: true })).toBeFocused();
  await page.keyboard.press("End");
  await expect(tabs.getByRole("tab", { name: labels[4], exact: true })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await page.keyboard.press("Home");
  await expect(tabs.getByRole("tab").first()).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(tabs.getByRole("tab").last()).toBeFocused();
  await tabs.getByRole("tab", { name: labels[2], exact: true }).click();
  await page
    .getByRole("group", { name: "انتخاب واحدها یا ساکنان" })
    .getByRole("button", { name: "ساکنان", exact: true })
    .click();
  await expect(page.getByRole("heading", { name: "ساکنان ساختمان", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "افزودن ساکن", exact: true })).toBeDisabled();
  await tabs.getByRole("tab", { name: labels[3], exact: true }).click();
  const cars = page
    .getByRole("group", { name: "انتخاب پارکینگ یا خودروها" })
    .getByRole("button", { name: "خودروها", exact: true });
  await cars.click();
  await expect(cars).toHaveAttribute("aria-pressed", "true");
  await expect(cars).toHaveCSS("background-color", "rgb(18, 59, 99)");
  await expect(page.getByRole("heading", { name: "خودروهای ساختمان", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "افزودن خودرو", exact: true })).toBeDisabled();
});

test("all building sections fit phone, tablet and desktop in light and dark themes", async ({
  context,
  page,
}, testInfo) => {
  await openBuilding(context, page);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const tabs = page.getByRole("tablist", { name: "بخش‌های ساختمان" });
  for (const dark of [false, true]) {
    if (dark) await page.getByRole("button", { name: "فعال کردن حالت تیره" }).click();
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const label of labels) {
        await tabs.getByRole("tab", { name: label, exact: true }).click();
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          `${label}, ${width}px`,
        ).toBe(true);
        const bounds = await tabs.getByRole("tab", { name: label, exact: true }).boundingBox();
        expect(bounds?.height).toBeGreaterThanOrEqual(48);
        await expect(page.getByRole("tabpanel")).toHaveCount(1);
      }
      if (width === 390 || width === 1440) {
        await tabs.getByRole("tab", { name: labels[3], exact: true }).click();
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
        await page.screenshot({
          path: testInfo.outputPath(`building-navigation-${dark ? "dark" : "light"}-${width}.png`),
          fullPage: true,
          animations: "disabled",
        });
      }
    }
  }
  expect(errors).toEqual([]);
});
