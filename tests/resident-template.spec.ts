import { expect, test, type BrowserContext } from "@playwright/test";

const backend = "http://127.0.0.1:3101";
const route = "/api/buildings/templates/residents";
const expectedCsv = "\uFEFFنام,نام خانوادگی,واحد\r\nنمونه,آزمایشی,1\r\n";
async function selectManager(context: BrowserContext) {
  await context.addCookies([
    { name: "balkon_token", value: "test-otp-token", url: "http://127.0.0.1:3100", httpOnly: true },
  ]);
  expect(
    (
      await context.request.post("/api/contexts/select", {
        data: { contextCode: "ctx_test_management" },
      })
    ).ok(),
  ).toBe(true);
}
test.beforeEach(async ({ request }) => {
  await request.post(`${backend}/_test/reset`);
  await request.post(`${backend}/_test/tier/bronze`);
});

test("template download requires an authorized management selection", async ({ context }) => {
  expect((await context.request.get(route)).status()).toBe(401);
  await selectManager(context);
  await context.request.post("/api/contexts/select", {
    data: { contextCode: "ctx_test_resident" },
  });
  expect((await context.request.get(route)).status()).toBe(403);
  expect(
    await (await context.request.get(`${backend}/_test/resident-template-calls`)).json(),
  ).toEqual([]);
  await context.request.post(`${backend}/_test/reset`);
  await selectManager(context);
  expect((await context.request.get(route)).status()).toBe(200);
});

test("the backend can deny template download even for a selected manager", async ({ context }) => {
  await selectManager(context);
  await context.request.post(`${backend}/_test/resident-template/forbidden`);
  const response = await context.request.get(route);
  expect(response.status()).toBe(403);
  expect(await response.json()).toMatchObject({ message: "اجازه دریافت فایل نمونه را ندارید." });
  expect(response.headers()["content-disposition"]).toBeUndefined();
});

test("template download preserves bytes and forwards only the server-side session", async ({
  context,
}) => {
  await selectManager(context);
  const response = await context.request.get(route);
  expect(response.status()).toBe(200);
  expect(await response.body()).toEqual(Buffer.from(expectedCsv));
  expect(response.headers()["content-type"]).toBe("text/csv; charset=utf-8");
  expect(response.headers()["content-disposition"]).toContain("residents-template.csv");
  expect(response.headers()["cache-control"]).toContain("no-store");
  expect(response.headers()["set-cookie"]).toBeUndefined();
  expect(
    await (await context.request.get(`${backend}/_test/resident-template-calls`)).json(),
  ).toEqual([{ authorization: "Bearer test-otp-token", contextCode: "ctx_test_management" }]);
});

for (const scenario of ["json", "html", "empty", "error", "missing"]) {
  test(`invalid or failed template response is not a downloaded file: ${scenario}`, async ({
    context,
  }) => {
    await selectManager(context);
    await context.request.post(`${backend}/_test/resident-template/${scenario}`);
    const response = await context.request.get(route);
    expect(response.status()).toBe(scenario === "missing" ? 404 : 502);
    expect(response.headers()["content-type"]).toContain("application/json");
    expect(response.headers()["content-disposition"]).toBeUndefined();
    expect(await response.text()).not.toContain("Private diagnostic");
  });
}

test("the setup dialog downloads the backend template, preserves its Unicode filename and supports retry", async ({
  page,
  context,
}) => {
  await selectManager(context);
  await page.goto("/app/manager");
  await page.getByRole("button", { name: /اطلاعات ساختمان را یک‌جا وارد کنید/ }).click();
  const dialog = page.getByRole("dialog");
  const downloadButton = dialog.getByRole("button", { name: "دانلود فایل نمونه", exact: true });
  await page.request.post(`${backend}/_test/resident-template/error`);
  await downloadButton.click();
  await expect(dialog.getByRole("alert")).toContainText("فایل نمونه دریافت نشد");
  await expect(downloadButton).toBeEnabled();
  await page.request.post(`${backend}/_test/resident-template/unicode`);
  const downloaded = page.waitForEvent("download");
  await downloadButton.click();
  const file = await downloaded;
  expect(file.suggestedFilename()).toBe("ساکنان نمونه.csv");
  const stream = await file.createReadStream();
  const chunks = [];
  for await (const chunk of stream!) chunks.push(chunk);
  expect(Buffer.concat(chunks).toString("utf8")).toBe(expectedCsv);
  await expect(dialog.getByRole("alert")).toHaveCount(0);
  await expect(dialog).toBeVisible();
});

test("a pending template request disables repeated clicks", async ({ page, context }) => {
  await selectManager(context);
  await page.request.post(`${backend}/_test/resident-template/slow`);
  await page.goto("/app/manager");
  await page.getByRole("button", { name: /اطلاعات ساختمان را یک‌جا وارد کنید/ }).click();
  const dialog = page.getByRole("dialog");
  const downloaded = page.waitForEvent("download");
  await dialog.getByRole("button", { name: "دانلود فایل نمونه", exact: true }).click();
  await expect(dialog.getByRole("button", { name: "در حال دریافت…" })).toBeDisabled();
  await downloaded;
  expect(
    await (await page.request.get(`${backend}/_test/resident-template-calls`)).json(),
  ).toHaveLength(1);
});
