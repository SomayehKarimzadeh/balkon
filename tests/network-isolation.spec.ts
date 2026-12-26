import { test, expect } from "@playwright/test";

test("the preview restricts scripted connections to its own origin", async ({ page }) => {
  let externalReachedNetwork = false;
  // A reserved test domain is intercepted; no real external server is contacted.
  await page.route("https://outside.invalid/**", async (route) => {
    externalReachedNetwork = true;
    await route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
  });
  const response = await page.goto("/login", { waitUntil: "load" });
  expect(response?.headers()["content-security-policy"]).toContain("connect-src 'self'");
  const result = await page.evaluate(async () => {
    const violations: string[] = [];
    document.addEventListener("securitypolicyviolation", (event) => {
      if (event.effectiveDirective === "connect-src") violations.push(event.blockedURI);
    });
    let blocked = false;
    try {
      await fetch("https://outside.invalid/probe");
    } catch {
      blocked = true;
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
    return { blocked, violations };
  });
  expect(result.blocked).toBe(true);
  expect(result.violations).toContain("https://outside.invalid/probe");
  expect(externalReachedNetwork).toBe(false);
  await page.locator(".brand").first().click();
  await expect(page).toHaveURL("/");
  await expect(page.locator("h1")).toBeVisible();
});
