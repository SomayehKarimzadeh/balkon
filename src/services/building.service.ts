import type { CurrentBuilding } from "@/types/current-building";
import { ApiError, responseError } from "./api-error";

export async function getCurrentBuilding(
  contextCode: string,
  signal: AbortSignal,
): Promise<CurrentBuilding> {
  let response;
  try {
    response = await fetch(`/api/buildings/current?${new URLSearchParams({ contextCode })}`, {
      cache: "no-store",
      signal,
    });
  } catch (error) {
    if (signal.aborted) throw error;
    throw new ApiError("ارتباط با سرویس ساختمان برقرار نشد؛ اتصال اینترنت را بررسی کنید.", 502);
  }
  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError("مشخصات ساختمان قابل‌خواندن نیست.", 502);
  }
  if (!response.ok || payload?.success !== true) throw responseError(payload, response.status);
  if (!payload.data || typeof payload.data !== "object" || typeof payload.data.id !== "string")
    throw new ApiError("مشخصات ساختمان دریافت نشد.", 502);
  return payload.data;
}
