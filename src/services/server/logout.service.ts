import "server-only";
import { API_ENDPOINTS, getApiUrl } from "@/config/api";
import { ApiError, responseError } from "@/services/api-error";

export async function logoutCurrentDevice(token: string): Promise<void> {
  let endpoint: URL;
  try {
    endpoint = getApiUrl(API_ENDPOINTS.logout);
  } catch {
    throw new ApiError("تنظیمات سرویس خروج معتبر نیست.", 503);
  }

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(15_000),
    });
  } catch (error) {
    throw new ApiError(
      "ارتباط با سرویس خروج برقرار نشد.",
      error instanceof Error && error.name === "TimeoutError" ? 504 : 502,
    );
  }

  // An expired or revoked token already has no usable server session.
  if (response.status === 401) return;
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    if (!response.ok) throw responseError(null, response.status);
    throw new ApiError("پاسخ سرویس خروج معتبر نیست.", 502);
  }
  if (!response.ok) throw responseError(payload, response.status);
  const body = payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {};
  if (body.success !== true || body.code !== "LOGOUT_SUCCESS") {
    if (body.success === false) throw responseError(body, 400);
    throw new ApiError("خروج توسط سرور تأیید نشد.", 502);
  }
}
