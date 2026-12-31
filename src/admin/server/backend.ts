import "server-only";
import { getApiUrl } from "@/config/api";
import { ApiError, responseError } from "@/services/api-error";

export const adminEndpoints = {
  otp: "/api/v1/admin/auth/otp",
  login: "/api/v1/admin/auth/login",
  profile: "/api/v1/admin/auth/getProfile",
  logout: "/api/v1/admin/auth/logout",
  dashboard: "/api/v1/admin/dashboard",
  buildingRequests: "/api/v1/admin/building_request",
  subscriptionOptions: "/api/v1/admin/building-subscriptions/options",
  buildings: "/api/v1/admin/buildings",
} as const;

export async function requestAdminBackend(
  path:
    | (typeof adminEndpoints)[keyof typeof adminEndpoints]
    | `/api/v1/admin/buildings/${string}`
    | `/api/v1/admin/building_request/${string}/status`,
  options: {
    body?: Record<string, unknown>;
    query?: URLSearchParams;
    token?: string;
    method?: "GET" | "POST" | "PATCH";
    successStatus?: number;
    timeoutMilliseconds?: number;
  } = {},
): Promise<Record<string, unknown>> {
  let endpoint: URL;
  try {
    endpoint = getApiUrl(path);
    if (options.query) endpoint.search = options.query.toString();
  } catch {
    throw new ApiError("تنظیمات ارتباط با پنل ادمین کامل نیست.", 503);
  }
  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: options.method ?? (options.body ? "POST" : "GET"),
      headers: {
        Accept: "application/json",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(options.timeoutMilliseconds ?? 15000),
    });
  } catch (error) {
    throw new ApiError(
      "ارتباط با سرویس ادمین برقرار نشد؛ دوباره تلاش کنید.",
      error instanceof Error && error.name === "TimeoutError" ? 504 : 502,
    );
  }
  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError("پاسخ سرویس ادمین قابل‌خواندن نیست.", 502);
  }
  if (!response.ok) throw responseError(payload, response.status);
  if (payload?.success === false) {
    const status =
      Number.isInteger(payload.statusCode) && payload.statusCode >= 400 && payload.statusCode <= 599
        ? payload.statusCode
        : 400;
    throw responseError(payload, status);
  }
  if (
    response.status !== (options.successStatus ?? 200) ||
    payload?.success !== true ||
    payload.statusCode !== (options.successStatus ?? 200)
  )
    throw new ApiError("پاسخ سرویس ادمین معتبر نیست.", 502);
  return payload;
}
