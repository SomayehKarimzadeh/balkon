import { test, expect } from "@playwright/test";

for (const [width, height] of [
  [320, 568],
  [390, 844],
  [740, 360],
  [768, 1024],
  [1366, 768],
]) {
  test("building picker " + width, async ({ page, context, request }) => {
    await request.post("http://127.0.0.1:3101/_test/reset");
    await page.setViewportSize({ width, height });
    await context.addCookies([
      {
        name: "balkon_token",
        value: "test-otp-token",
        url: "http://127.0.0.1:3100",
        httpOnly: true,
      },
    ]);
    await page.route("**/api/contexts", async (route) => {
      const response = await route.fetch();
      const json = await response.json();
      const [manager, resident] = json.data.availableContexts;
      json.data.availableContexts = [
        ...Array.from({ length: 10 }, (_, i) => ({
          ...manager,
          contextCode: "long" + i,
          displayName: "Building".repeat(12),
        })),
        resident,
      ];
      await route.fulfill({ response, json });
    });
    await page.goto("/demo/manager");
    await page.locator("#dashboard-context").click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("radio")).toHaveCount(11);
    expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    const submit = dialog.locator('button[type="submit"]');
    await expect(submit).toBeInViewport();
    expect(await dialog.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1);
    const search = dialog.getByRole("searchbox");
    await search.fill("102");
    await expect(dialog.getByRole("radio")).toHaveCount(1);
    await expect(dialog.getByRole("radio")).toBeInViewport();
    await dialog.getByRole("radio").check();
    await submit.click();
    await expect(page).toHaveURL(/resident$/);
    if (width < 768) await expect(page.locator("#dashboard-context")).toContainText("۱۰۲");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  });
}
