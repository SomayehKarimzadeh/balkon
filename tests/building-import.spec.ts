import { expect, test, type BrowserContext } from "@playwright/test";
const backend = "http://127.0.0.1:3101";
async function manager(context: BrowserContext) {
  await context.request.post(`${backend}/_test/reset`);
  await context.request.post(`${backend}/_test/tier/bronze`);
  await context.addCookies([
    { name: "balkon_token", value: "test-otp-token", url: "http://127.0.0.1:3100", httpOnly: true },
  ]);
  await context.request.post("/api/contexts/select", {
    data: { contextCode: "ctx_test_management" },
  });
}
const multipart = {
  contextCode: "ctx_test_management",
  file: {
    name: "residents.xlsx",
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    buffer: Buffer.from("sample fixture"),
  },
};

test("basic spreadsheet access does not require the separate building details feature", async ({
  context,
}) => {
  await manager(context);
  await context.request.post(`${backend}/_test/tier/basic`);
  await context.request.post(`${backend}/_test/import/warnings`);
  expect((await context.request.post("/api/buildings/imports", { multipart })).status()).toBe(201);
  expect(
    (
      await context.request.post("/api/buildings/imports/job-123/commit", {
        data: { contextCode: "ctx_test_management" },
      })
    ).status(),
  ).toBe(200);
});

test("the imports API authorizes upload independently of menu metadata", async ({
  context,
  page,
}) => {
  await manager(context);
  await context.request.post(`${backend}/_test/tier/no-import`);
  expect((await context.request.post("/api/buildings/imports", { multipart })).status()).toBe(201);
  await page.goto("/app/manager");
  await page.getByRole("button", { name: /اطلاعات ساختمان را یک‌جا وارد کنید/ }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("فایل اطلاعات ساختمان", { exact: true }).setInputFiles(multipart.file);
  await expect(dialog.getByRole("button", { name: "ارسال و بررسی فایل" })).toBeEnabled();
});
test("upload forwards the Postman file contract; errors block commit on the server", async ({
  context,
}) => {
  await manager(context);
  await context.request.post(`${backend}/_test/import/errors`);
  const response = await context.request.post("/api/buildings/imports", { multipart });
  expect(response.status()).toBe(201);
  const result = await response.json();
  expect(result.data.errors).toEqual([{ message: "موبایل مالک نامعتبر است", rowNumber: 2 }]);
  expect(result.data.warnings[0].rowNumber).toBe(6);
  const commit = await context.request.post("/api/buildings/imports/job-123/commit", {
    data: { contextCode: "ctx_test_management" },
  });
  expect(commit.status()).toBe(409);
  const calls = await (await context.request.get(`${backend}/_test/import-calls`)).json();
  expect(calls).toHaveLength(1);
  expect(calls[0]).toMatchObject({
    authorization: "Bearer test-otp-token",
    contextCode: "ctx_test_management",
    path: "/api/v1/buildings/imports?file",
  });
  expect(calls[0].body).toContain('name="file"');
  expect(calls[0].body).not.toContain('name="type"');
  expect(calls[0].body).not.toContain('name="contextCode"');
});

test("backend rejection remains forbidden for both upload and commit", async ({ context }) => {
  await manager(context);
  await context.request.post(`${backend}/_test/import/forbidden`);
  const upload = await context.request.post("/api/buildings/imports", { multipart });
  expect(upload.status()).toBe(403);
  expect((await upload.json()).success).toBe(false);
  await context.request.post(`${backend}/_test/import/warnings`);
  await context.request.post("/api/buildings/imports", { multipart });
  await context.request.post(`${backend}/_test/import/forbidden`);
  expect(
    (
      await context.request.post("/api/buildings/imports/job-123/commit", {
        data: { contextCode: "ctx_test_management" },
      })
    ).status(),
  ).toBe(403);
});
test("warnings allow final commit, scoped to reviewed job and selected building", async ({
  context,
}) => {
  await manager(context);
  await context.request.post(`${backend}/_test/import/warnings`);
  expect((await context.request.post("/api/buildings/imports", { multipart })).status()).toBe(201);
  expect(
    (
      await context.request.post("/api/buildings/imports/other-job/commit", {
        data: { contextCode: "ctx_test_management" },
      })
    ).status(),
  ).toBe(409);
  const response = await context.request.post("/api/buildings/imports/job-123/commit", {
    data: { contextCode: "ctx_test_management" },
  });
  expect(response.status()).toBe(200);
  expect((await response.json()).success).toBe(true);
  const calls = await (await context.request.get(`${backend}/_test/import-calls`)).json();
  expect(calls).toHaveLength(2);
  expect(calls[1].body).toBe("{}");
  expect(
    (
      await context.request.post("/api/buildings/imports/job-123/commit", {
        data: { contextCode: "ctx_test_management" },
      })
    ).status(),
  ).toBe(409);
});
test("file selection, review, warnings and final confirmation work on mobile and desktop", async ({
  context,
  page,
}) => {
  await manager(context);
  await context.request.post(`${backend}/_test/import/warnings`);
  await page.goto("/app/manager");
  await page.getByRole("button", { name: /اطلاعات ساختمان را یک‌جا وارد کنید/ }).click();
  const dialog = page.getByRole("dialog");
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
  await dialog.getByLabel("فایل اطلاعات ساختمان", { exact: true }).setInputFiles(multipart.file);
  await dialog.getByRole("button", { name: "ارسال و بررسی فایل" }).click();
  await expect(dialog.getByRole("heading", { name: "هشدارهای فایل" })).toBeVisible();
  await expect(dialog.getByText("ردیف ۶")).toBeVisible();
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
  }
  await dialog.getByRole("button", { name: "ثبت نهایی با وجود هشدارها" }).click();
  await expect(dialog.getByRole("heading", { name: "اطلاعات ساختمان ثبت شد" })).toBeVisible();
});

test("commit conflicts can be retried using the same reviewed job", async ({ context }) => {
  await manager(context);
  await context.request.post(`${backend}/_test/import/conflict`);
  await context.request.post("/api/buildings/imports", { multipart });
  const first = await context.request.post("/api/buildings/imports/job-123/commit", {
    data: { contextCode: "ctx_test_management" },
  });
  expect(first.status()).toBe(409);
  expect((await first.json()).errors[0].message).toContain("تعارض عضویت");
  await context.request.post(`${backend}/_test/import/warnings`);
  expect(
    (
      await context.request.post("/api/buildings/imports/job-123/commit", {
        data: { contextCode: "ctx_test_management" },
      })
    ).status(),
  ).toBe(200);
});

test("backend validation failures retain row messages without creating a review", async ({
  context,
}) => {
  await manager(context);
  await context.request.post(`${backend}/_test/import/failure`);
  const response = await context.request.post("/api/buildings/imports", { multipart });
  expect(response.status()).toBe(422);
  expect(await response.json()).toMatchObject({
    success: false,
    data: null,
    errors: [{ message: "ستون نام یافت نشد", rowNumber: 1 }],
  });
});

for (const stage of ["upload", "commit"]) {
  test(`internal import codes are hidden in the ${stage} form`, async ({ context, page }) => {
    await manager(context);
    await page.goto("/app/manager");
    await page.getByRole("button", { name: /اطلاعات ساختمان را یک‌جا وارد کنید/ }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("فایل اطلاعات ساختمان", { exact: true }).setInputFiles(multipart.file);
    if (stage === "commit") {
      await context.request.post(`${backend}/_test/import/warnings`);
      await dialog.getByRole("button", { name: "ارسال و بررسی فایل" }).click();
      await expect(dialog.getByRole("button", { name: "ثبت نهایی با وجود هشدارها" })).toBeVisible();
    }
    await context.request.post(`${backend}/_test/import/already-completed`);
    const responsePromise = page.waitForResponse(
      (response) =>
        response.request().method() === "POST" && response.url().includes("/api/buildings/imports"),
    );
    await dialog
      .getByRole("button", {
        name: stage === "commit" ? "ثبت نهایی با وجود هشدارها" : "ارسال و بررسی فایل",
      })
      .click();
    const response = await responsePromise;
    expect(response.status()).toBe(409);
    expect((await response.json()).errors).toEqual([]);
    await expect(dialog.getByRole("alert")).toHaveText(
      "اطلاعات اولیه این ساختمان قبلاً ثبت نهایی شده است.",
    );
    await expect(dialog).not.toContainText("INITIAL_IMPORT_ALREADY_COMPLETED");
    await expect(dialog.getByRole("heading", { name: "خطاهای فایل" })).toHaveCount(0);
  });
}
test("mismatched context and missing login cannot upload", async ({ context }) => {
  expect((await context.request.post("/api/buildings/imports", { multipart })).status()).toBe(401);
  await manager(context);
  expect(
    (
      await context.request.post("/api/buildings/imports", {
        multipart: { ...multipart, contextCode: "different" },
      })
    ).status(),
  ).toBe(409);
});
