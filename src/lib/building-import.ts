import type { BuildingImportIssue, BuildingImportReview } from "@/types/building-import";
import { validCount } from "./dashboard-metrics";
import { userErrorText } from "./user-error-message";

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function importIssues(value: unknown): BuildingImportIssue[] {
  if (value == null) return [];
  if (typeof value === "string") {
    const message = userErrorText(value);
    return message ? [{ message }] : [];
  }
  if (Array.isArray(value)) return value.flatMap(importIssues);
  if (!record(value)) return [];
  if ("message" in value) {
    const message = userErrorText(value.message);
    if (!message) return [];
    const rowNumber = value.row_number ?? value.rowNumber;
    return [
      {
        message,
        ...(validCount(rowNumber) && rowNumber > 0 ? { rowNumber } : {}),
      },
    ];
  }
  return Object.entries(value)
    .filter(
      ([key]) =>
        ![
          "code",
          "field",
          "value",
          "column",
          "row_number",
          "rowNumber",
          "trace",
          "exception",
        ].includes(key),
    )
    .flatMap(([, entry]) => importIssues(entry));
}

export function readBuildingImport(value: unknown): BuildingImportReview {
  if (
    !record(value) ||
    typeof value.id !== "string" ||
    !value.id.trim() ||
    typeof value.status !== "string" ||
    typeof value.fileName !== "string" ||
    !validCount(value.totalRows) ||
    !validCount(value.validRows) ||
    !validCount(value.errorRows) ||
    typeof value.hasErrors !== "boolean" ||
    typeof value.hasWarnings !== "boolean" ||
    !Array.isArray(value.errors) ||
    !Array.isArray(value.warnings) ||
    !Array.isArray(value.membershipConflicts)
  ) {
    throw new Error("پاسخ بررسی فایل کامل نیست.");
  }
  const errors = importIssues(value.errors);
  const warnings = importIssues(value.warnings);
  const additionalError = userErrorText(value.errorMessage2);
  if (additionalError) errors.push({ message: additionalError });
  return {
    id: value.id,
    status: value.status,
    ...(typeof value.statusLabel === "string" ? { statusLabel: value.statusLabel } : {}),
    fileName: value.fileName,
    totalRows: value.totalRows,
    validRows: value.validRows,
    errorRows: value.errorRows,
    hasErrors:
      value.hasErrors ||
      value.errorRows > 0 ||
      value.errors.length > 0 ||
      (typeof value.errorMessage2 === "string" && value.errorMessage2.trim().length > 0) ||
      value.membershipConflicts.length > 0,
    hasWarnings: value.hasWarnings || value.warnings.length > 0,
    errors,
    warnings,
    membershipConflictCount: value.membershipConflicts.length,
    committedAt: typeof value.committedAt === "string" ? value.committedAt : null,
  };
}
