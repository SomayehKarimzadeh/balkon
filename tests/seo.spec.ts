import { test, expect } from "@playwright/test";

test("homepage SEO and crawler configuration agree with deployment", async ({ page, request }) => {
  const origin = process.env.SITE_URL?.trim();
  const url = origin ? new URL("/", origin).href : undefined;
  const robots = await (await request.get("/robots.txt")).text();
  const map = await (await request.get("/sitemap.xml")).text();
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/?utm_source=check");
  await expect(page.locator("html")).toHaveAttribute("lang", "fa");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page).toHaveTitle(/بالکن.*مدیریت ساختمان/);
  await expect(page.locator("meta[name=description]")).toHaveAttribute("content", /آپارتمان/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  const canonical = page.locator("link[rel=canonical]");
  const directives = page.locator("meta[name=robots]");
  if (url) {
    expect(robots).toContain("Sitemap: " + url + "sitemap.xml");
    expect(robots).not.toContain("Disallow: /");
    expect(map.match(/<loc>.*?<\/loc>/g)).toEqual(["<loc>" + url + "</loc>"]);
    await expect(canonical).toHaveJSProperty("href", url);
    await expect(directives).toHaveAttribute("content", /^index/);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      url + "icons/icon-512.png",
    );
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary");
    expect(
      JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}"),
    ).toMatchObject({ "@type": "WebSite", url, name: "بالکن" });
  } else {
    expect(robots).toContain("Disallow: /");
    expect(map).not.toContain("<loc>");
    await expect(canonical).toHaveCount(0);
    await expect(directives).toHaveAttribute("content", /noindex/);
  }
  for (const route of ["/login", "/profile", "/demo", "/demo/manager", "/demo/resident"]) {
    const res = await request.get(route);
    expect(res.ok()).toBe(true);
    expect(await res.text()).toMatch(/<meta name="robots" content="noindex/);
  }
});
