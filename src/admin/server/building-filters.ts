import { ApiError } from "@/services/api-error";
import { normalizeDigits } from "@/features/auth/shared/validation";
import { validDateTime } from "../shared/date-time";
import { buildingStatuses, buildingSorts } from "../buildings/filter-options";

export function buildingFilters(request: Request) {
  const incoming = new URL(request.url).searchParams;
  const result = new URLSearchParams();
  const integerFields: Record<string, [number, number]> = {
    page: [1, 1000000],
    per_page: [1, 100],
    type: [1, 4],
    province_id: [1, Number.MAX_SAFE_INTEGER],
    city_id: [1, Number.MAX_SAFE_INTEGER],
    construction_year_from: [1300, 1500],
    construction_year_to: [1300, 1500],
  };
  for (const [key, raw] of incoming) {
    if (incoming.getAll(key).length !== 1) throw new ApiError("فیلتر تکراری معتبر نیست.", 422);
    const value = normalizeDigits(raw.trim());
    if (Object.hasOwn(integerFields, key)) {
      const [min, max] = integerFields[key];
      if (
        !/^\d+$/.test(value) ||
        !Number.isSafeInteger(Number(value)) ||
        Number(value) < min ||
        Number(value) > max
      )
        throw new ApiError("مقدار عددی فیلتر معتبر نیست.", 422);
    } else if (key === "search" || key === "city") {
      if (Array.from(value).length > (key === "search" ? 200 : 100))
        throw new ApiError("عبارت جست‌وجو بیش از حد طولانی است.", 422);
    } else if (key === "status") {
      if (!buildingStatuses.some((item) => item[0] === value))
        throw new ApiError("وضعیت ساختمان معتبر نیست.", 422);
    } else if (key === "sort_by") {
      if (!buildingSorts.some((item) => item[0] === value))
        throw new ApiError("ترتیب فهرست معتبر نیست.", 422);
    } else if (["sort_dir", "has_manager", "has_empty_units", "trashed"].includes(key)) {
      if (!(key === "sort_dir" ? ["asc", "desc"] : ["0", "1"]).includes(value))
        throw new ApiError("گزینه فیلتر معتبر نیست.", 422);
    } else if (key === "created_from" || key === "created_to") {
      if (!validDateTime(`${value} 00:00:00`))
        throw new ApiError("بازه تاریخ ثبت معتبر نیست.", 422);
    } else throw new ApiError("این فیلتر پشتیبانی نمی‌شود.", 422);
    if (value) result.set(key, Object.hasOwn(integerFields, key) ? String(Number(value)) : value);
  }
  for (const [start, end] of [
    ["construction_year_from", "construction_year_to"],
    ["created_from", "created_to"],
  ]) {
    if (result.has(start) && result.has(end) && result.get(end)! < result.get(start)!)
      throw new ApiError("پایان بازه نباید قبل از شروع باشد.", 422);
  }
  if (!result.has("page")) result.set("page", "1");
  if (!result.has("per_page")) result.set("per_page", "15");
  return result;
}
