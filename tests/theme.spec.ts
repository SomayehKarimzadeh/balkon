import { expect, test, type BrowserContext } from "@playwright/test";

async function selectManager(context: BrowserContext) {
  await context.request.post("http://127.0.0.1:3101/_test/reset");
  await context.request.post("http://127.0.0.1:3101/_test/tier/bronze");
  await context.addCookies([
    { name: "balkon_token", value: "test-otp-token", url: "http://127.0.0.1:3100", httpOnly: true },
  ]);
  await context.request.post("/api/contexts/select", {
    data: { contextCode: "ctx_test_management" },
  });
}

test("theme changes persist through reload, reach every panel section, and stay responsive", async ({
  context,
  page,
}, testInfo) => {
  await selectManager(context);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/app/manager");
  await page.getByRole("button", { name: "فعال کردن حالت تیره" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect((await context.cookies()).find((cookie) => cookie.name === "balkon_theme")?.value).toBe(
    "dark",
  );
  const html = await (await page.request.get("/app/manager")).text();
  expect(html).toContain('data-theme="dark"');
  await page.reload();
  await expect(page.getByRole("button", { name: "فعال کردن حالت روشن" })).toBeVisible();
  const nav = page.getByRole("navigation", { name: "منوی پنل" });
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const section of ["خانه", "ساختمان", "امور مالی", "درخواست‌ها", "بیشتر"]) {
      await nav.getByRole("button", { name: section, exact: true }).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
    }
    await nav.getByRole("button", { name: "خانه", exact: true }).click();
    await expect(page.getByRole("region", { name: "موجودی ساختمان", exact: true })).toBeVisible();
    if (width === 390 || width === 1440)
      await page.screenshot({
        path: testInfo.outputPath(`theme-dark-${width}.png`),
        animations: "disabled",
      });
  }
  await page.getByRole("button", { name: /اطلاعات ساختمان را یک‌جا وارد کنید/ }).click();
  await expect(page.getByRole("dialog")).toHaveCSS("background-color", "rgb(23, 37, 55)");
  await page.keyboard.press("Escape");
  for (const url of ["/profile", "/demo/manager", "/demo/resident"]) {
    await page.goto(url);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        `${url} at ${width}px`,
      ).toBe(true);
    }
  }
  await page.getByRole("button", { name: "فعال کردن حالت روشن" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  expect(errors).toEqual([]);
});

test("public pages, login, and the offline page use the saved theme", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  await page.getByRole("button", { name: "فعال کردن حالت تیره" }).click();
  for (const url of ["/", "/login", "/offline.html"]) {
    await page.goto(url);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    }
    await page.screenshot({
      path: testInfo.outputPath(`dark-${url === "/" ? "landing" : url.slice(1)}.png`),
      animations: "disabled",
    });
  }
  await page.goto("/login");
  await page.getByRole("button", { name: "فعال کردن حالت روشن" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("theme changes synchronize with another open tab", async ({ context, page }) => {
  await page.goto("/login");
  const other = await context.newPage();
  await other.goto("/login");
  await page.getByRole("button", { name: "فعال کردن حالت تیره" }).click();
  await expect(other.locator("html")).toHaveAttribute("data-theme", "dark");
  await other.close();
});
