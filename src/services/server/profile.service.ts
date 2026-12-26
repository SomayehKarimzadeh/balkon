import "server-only";
import { API_ENDPOINTS, getApiUrl } from "@/config/api";
import { ApiError, responseError } from "@/services/api-error";
import { readUserProfile, type UserProfile } from "@/types/profile";

export async function fetchProfileFromBackend(token: string): Promise<UserProfile> {
  let endpoint: URL;
  try {
    endpoint = getApiUrl(API_ENDPOINTS.me);
  } catch {
    throw new ApiError("تنظیمات سرویس پروفایل معتبر نیست.", 503);
  }

  let response: Response;
  try {
    // The documented endpoint is POST without a request body. The token stays on the server.
    response = await fetch(endpoint, {
      method: "POST",
      headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(15_000),
    });
  } catch (error) {
    const timeout = error instanceof Error && error.name === "TimeoutError";
    throw new ApiError("ارتباط با سرویس پروفایل برقرار نشد.", timeout ? 504 : 502);
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    if (!response.ok) throw responseError(null, response.status);
    throw new ApiError("پاسخ پروفایل معتبر نیست.", 502);
  }
  if (!response.ok) throw responseError(payload, response.status);
  const body = payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {};
  if (body.success === false) {
    const status =
      typeof body.statusCode === "number" && body.statusCode >= 400 && body.statusCode <= 599
        ? body.statusCode
        : 400;
    throw responseError(body, status);
  }
  const profile = body.success === true ? readUserProfile(body.data) : null;
  if (!profile) throw new ApiError("اطلاعات پروفایل دریافت‌شده معتبر نیست.", 502);
  return profile;
}
