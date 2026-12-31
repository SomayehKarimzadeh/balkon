import { getJson } from "@/services/api";
import { ApiError, responseError } from "@/services/api-error";
import type { BuildingRequest } from "../building-requests/types";
export async function getBuildingRequests(): Promise<BuildingRequest[]> {
  const payload = (await getJson("/api/admin/building-requests")) as {
    success?: boolean;
    data?: unknown;
  };
  if (payload.success !== true || !Array.isArray(payload.data))
    throw new ApiError("فهرست درخواست‌ها معتبر نیست.", 502);
  return payload.data as BuildingRequest[];
}
export async function approveBuildingRequest(id: string) {
  let response;
  let payload;
  const uncertain =
    "نتیجه تغییر وضعیت مشخص نشد؛ فهرست را به‌روزرسانی کنید و پیش از تلاش دوباره وضعیت را بررسی کنید.";
  try {
    response = await fetch(`/api/admin/building-requests/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      credentials: "same-origin",
      cache: "no-store",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ status: 1 }),
      signal: AbortSignal.timeout(35000),
    });
    payload = await response.json();
  } catch {
    throw new ApiError(uncertain, 502);
  }
  if (response.status >= 500) throw new ApiError(uncertain, response.status);
  if (!response.ok) throw responseError(payload, response.status);
  if (response.status !== 200 || payload?.success !== true) throw new ApiError(uncertain, 502);
}
