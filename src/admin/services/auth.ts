import { postJson } from "@/services/api";
import { ApiError } from "@/services/api-error";

async function submit(path: string, input: unknown, expectedCode?: string) {
  const response = await postJson(path, input);
  const body =
    response && typeof response === "object" ? (response as Record<string, unknown>) : {};
  if (body.success !== true || (expectedCode && body.code !== expectedCode))
    throw new ApiError("پاسخ ورود ادمین معتبر نیست؛ دوباره تلاش کنید.", 502);
}

export function requestAdminCode(mobile: string, password: string) {
  return submit("/api/admin/auth/otp", { mobile, password }, "OTP_SENT");
}
export function verifyAdminCode(code: string) {
  return submit("/api/admin/auth/login", { code }, "LOGIN_SUCCESS");
}
export function restartAdminLogin() {
  return submit("/api/admin/auth/cancel", undefined);
}
export function endAdminSession() {
  return submit("/api/admin/auth/logout", undefined, "LOGOUT_SUCCESS");
}
