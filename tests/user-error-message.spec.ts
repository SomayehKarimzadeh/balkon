import { expect, test } from "@playwright/test";
import { userErrorMessage, userErrorText } from "../src/lib/user-error-message";
import { importIssues, readBuildingImport } from "../src/lib/building-import";
import { responseError } from "../src/services/api-error";

test("technical codes and diagnostics are replaced with a Persian explanation", () => {
  for (const value of [
    "INITIAL_IMPORT_ALREADY_COMPLETED",
    "owner_mobile",
    "Failed to fetch",
    "خطای SQLSTATE در پایگاه داده",
    "ثبت ناموفق: INITIAL_IMPORT_ALREADY_COMPLETED",
  ]) {
    expect(userErrorText(value)).toBeNull();
    expect(userErrorMessage(value)).toBe("انجام درخواست ممکن نشد؛ دوباره تلاش کنید.");
  }
  const message = "اطلاعات اولیه این ساختمان قبلاً ثبت شده است.";
  expect(userErrorMessage(message)).toBe(message);
  expect(userErrorText("فایل CSV نباید خالی باشد.")).toBe("فایل CSV نباید خالی باشد.");
});

test("shared API errors keep status and code separate from their displayed message", () => {
  const error = responseError(
    { code: "INITIAL_IMPORT_ALREADY_COMPLETED", message: "INITIAL_IMPORT_ALREADY_COMPLETED" },
    409,
  );
  expect(error.message).toBe("انجام درخواست ممکن نشد؛ دوباره تلاش کنید.");
  expect(error.status).toBe(409);
  expect(error.code).toBe("INITIAL_IMPORT_ALREADY_COMPLETED");
  expect(responseError({ code: "USER_NOT_FOUND", message: "ss" }, 404).message).toBe(
    "کاربری با این شماره پیدا نشد.",
  );
});

test("row validation messages remain readable without exposing diagnostic metadata", () => {
  expect(
    importIssues([
      { message: "INITIAL_IMPORT_ALREADY_COMPLETED" },
      { message: "موبایل مالک نامعتبر است", field: "owner_mobile", value: "096700", row_number: 2 },
      { code: "INTERNAL_ERROR", field: "owner_mobile", value: "نام داخلی" },
      { owner_mobile: ["شماره موبایل را وارد کنید."] },
      { message: "اطلاعات ساکن کامل نیست", rowNumber: 6 },
    ]),
  ).toEqual([
    { message: "موبایل مالک نامعتبر است", rowNumber: 2 },
    { message: "شماره موبایل را وارد کنید." },
    { message: "اطلاعات ساکن کامل نیست", rowNumber: 6 },
  ]);
});

test("hiding an internal error never makes a failed import eligible for confirmation", () => {
  const review = readBuildingImport({
    id: "job-1",
    status: "parsed",
    fileName: "residents.xlsx",
    totalRows: 1,
    validRows: 1,
    errorRows: 0,
    hasErrors: false,
    hasWarnings: false,
    errors: [{ message: "ROW_INTERNAL_ERROR" }],
    warnings: [],
    membershipConflicts: [],
  });
  expect(review.errors).toEqual([]);
  expect(review.hasErrors).toBe(true);
});
