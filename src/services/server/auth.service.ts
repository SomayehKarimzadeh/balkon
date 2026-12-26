import "server-only";
import { API_ENDPOINTS, getApiUrl } from "@/config/api";
import {
  isOtpSentResponse,
  type AuthSuccess,
  type OtpSentResponse,
  type PasswordLoginInput,
  type RequestOtpInput,
  type VerifyOtpInput,
} from "@/types/auth";
import { ApiError, responseError } from "../api-error";

function getOtpEndpoint(): URL {
  try {
    return getApiUrl(API_ENDPOINTS.requestOtp);
  } catch {
    throw new ApiError("تنظیمات سرویس ارسال کد معتبر نیست.", 503, "API_CONFIG_INVALID");
  }
}

export async function sendOtpToBackend(input: RequestOtpInput): Promise<OtpSentResponse> {
  const endpoint = getOtpEndpoint();
  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      cache: "no-store",
      redirect: "error",
      body: JSON.stringify(input),
      signal: AbortSignal.timeout(15_000),
    });
  } catch (error) {
    const timeout = error instanceof Error && error.name === "TimeoutError";
    throw new ApiError(
      timeout
        ? "سرویس ارسال کد به‌موقع پاسخ نداد؛ دوباره تلاش کنید."
        : "ارتباط با سرویس ارسال کد برقرار نشد.",
      timeout ? 504 : 502,
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError("پاسخ سرویس ارسال کد معتبر نیست.", 502);
  }
  if (!response.ok) throw responseError(payload, response.status);
  if (!isOtpSentResponse(payload)) {
    const failed =
      payload && typeof payload === "object" && "success" in payload && payload.success === false;
    if (failed) throw responseError(payload, 400);
    throw new ApiError("پاسخ سرویس ارسال کد با قرارداد مشخص‌شده مطابقت ندارد.", 502);
  }
  return payload;
}

function readAccessToken(data: unknown): string | undefined {
  if (typeof data === "string" && data.length > 0) return data;
  if (!data || typeof data !== "object") return;
  const record = data as Record<string, unknown>;
  for (const key of ["token", "access_token", "accessToken", "plainTextToken"]) {
    const value = record[key];
    if (typeof value === "string" && value.length > 0) return value;
  }
  if (record.user && typeof record.user === "object") {
    const token = (record.user as Record<string, unknown>).token;
    if (typeof token === "string" && token.length > 0) return token;
  }
  return;
}

async function authenticate(
  path: string,
  input: PasswordLoginInput,
): Promise<{
  body: AuthSuccess;
  token?: string;
  upstream: Response;
}> {
  let endpoint: URL;
  try {
    endpoint = getApiUrl(path);
  } catch {
    throw new ApiError("تنظیمات سرویس ورود معتبر نیست.", 503, "API_CONFIG_INVALID");
  }

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      cache: "no-store",
      redirect: "error",
      body: JSON.stringify(input),
      signal: AbortSignal.timeout(15_000),
    });
  } catch (error) {
    const timeout = error instanceof Error && error.name === "TimeoutError";
    throw new ApiError(
      timeout
        ? "سرویس ورود به‌موقع پاسخ نداد؛ دوباره تلاش کنید."
        : "ارتباط با سرویس ورود برقرار نشد.",
      timeout ? 504 : 502,
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError("پاسخ سرویس ورود معتبر نیست.", 502);
  }
  if (!response.ok) throw responseError(payload, response.status);

  const body = payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {};
  if (body.success !== true || typeof body.message !== "string") {
    if (body.success === false) throw responseError(payload, 400);
    throw new ApiError("پاسخ سرویس ورود با قرارداد مشخص‌شده مطابقت ندارد.", 502);
  }

  const token = readAccessToken(body.data);
  return {
    body: {
      success: true,
      message: body.message,
      code: typeof body.code === "string" ? body.code : undefined,
    },
    token,
    upstream: response,
  };
}

export function loginWithPassword(input: PasswordLoginInput) {
  return authenticate(API_ENDPOINTS.login, input);
}

export function verifyOtpWithBackend(input: VerifyOtpInput) {
  // The backend shares its login endpoint for passwords and SMS codes.
  return loginWithPassword({ mobile: input.mobile, password: input.code });
}
