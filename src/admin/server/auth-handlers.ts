import "server-only";
import { ApiError } from "@/services/api-error";
import {
  normalizeAdminDigits,
  normalizeAdminMobile,
  validateAdminCode,
  validateAdminMobile,
  validateAdminPassword,
} from "../auth/validation";
import { adminEndpoints, requestAdminBackend } from "./backend";
import {
  assertAdminSessionConfig,
  clearAdminChallenge,
  clearAdminSession,
  createAdminChallenge,
  readAdminChallenge,
  readAdminToken,
  startAdminSession,
} from "./session";
import { fetchAdminProfile, getAdminProfile } from "./profile";

const headers = { "Cache-Control": "private, no-store" };
function reply(body: unknown, status = 200) {
  return Response.json(body, { status, headers });
}

function verifyOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host") ?? new URL(request.url).host;
  if (request.headers.get("sec-fetch-site") === "cross-site")
    throw new ApiError("درخواست باید از همین سایت ارسال شود.", 403);
  if (origin) {
    try {
      if (new URL(origin).host === host) return;
    } catch {
      /* Invalid origins are rejected below. */
    }
    throw new ApiError("درخواست باید از همین سایت ارسال شود.", 403);
  }
}

async function bodyOf(request: Request): Promise<Record<string, unknown>> {
  verifyOrigin(request);
  if (Number(request.headers.get("content-length")) > 8192)
    throw new ApiError("درخواست بیش از حد بزرگ است.", 413);
  let body;
  try {
    body = await request.json();
  } catch {
    throw new ApiError("درخواست معتبر نیست.", 400);
  }
  if (!body || typeof body !== "object" || Array.isArray(body))
    throw new ApiError("درخواست معتبر نیست.", 400);
  return body;
}

function failed(error: unknown) {
  return reply(
    {
      success: false,
      message:
        error instanceof ApiError
          ? error.message
          : "انجام درخواست ادمین ممکن نشد؛ دوباره تلاش کنید.",
      code: error instanceof ApiError ? error.code : undefined,
    },
    error instanceof ApiError ? error.status : 500,
  );
}

export async function requestAdminOtp(request: Request) {
  try {
    const body = await bodyOf(request);
    const mobile = typeof body.mobile === "string" ? normalizeAdminMobile(body.mobile) : "";
    const password = typeof body.password === "string" ? body.password : "";
    const error = validateAdminMobile(mobile) ?? validateAdminPassword(password);
    if (error) throw new ApiError(error, 422);
    assertAdminSessionConfig();
    await clearAdminChallenge();
    const payload = await requestAdminBackend(adminEndpoints.otp, { body: { mobile, password } });
    const sent = payload.code === "OTP_SEND" || payload.code === "OTP_SENT";
    if (!sent || payload.data !== null)
      throw new ApiError("ارسال کد تأیید توسط سرویس ادمین تأیید نشد.", 502);
    await createAdminChallenge(mobile);
    return reply({
      success: true,
      code: "OTP_SENT",
      message: "درخواست کد ثبت شد. کد پیامکی را وارد کنید.",
    });
  } catch (error) {
    return failed(error);
  }
}

export async function loginAdmin(request: Request) {
  try {
    const body = await bodyOf(request);
    const challenge = await readAdminChallenge();
    if (!challenge)
      throw new ApiError(
        "مهلت تأیید تمام شده است. شماره و رمز عبور را دوباره وارد کنید.",
        409,
        "ADMIN_CHALLENGE_EXPIRED",
      );
    const code = typeof body.code === "string" ? normalizeAdminDigits(body.code.trim()) : "";
    const error = validateAdminCode(code);
    if (error) throw new ApiError(error, 422);
    const payload = await requestAdminBackend(adminEndpoints.login, {
      body: { mobile: challenge.mobile, password: code },
    });
    const data =
      payload.data && typeof payload.data === "object"
        ? (payload.data as Record<string, unknown>)
        : {};
    const token = data.accessToken;
    if (
      payload.code !== "LOGIN_SUCCESS" ||
      typeof token !== "string" ||
      !/^[\x21-\x7e]{1,2048}$/.test(token)
    )
      throw new ApiError("ورود تأیید شد اما نشست معتبر دریافت نشد؛ دوباره تلاش کنید.", 502);
    await fetchAdminProfile(token);
    await startAdminSession(token);
    return reply({ success: true, code: "LOGIN_SUCCESS", message: "ورود با موفقیت انجام شد." });
  } catch (error) {
    return failed(error);
  }
}

export async function cancelAdminLogin(request: Request) {
  try {
    verifyOrigin(request);
    await clearAdminChallenge();
    return reply({ success: true, message: "اطلاعات ورود را دوباره وارد کنید." });
  } catch (error) {
    return failed(error);
  }
}

export async function logoutAdmin(request: Request) {
  try {
    verifyOrigin(request);
    const token = await readAdminToken();
    if (token) {
      try {
        const payload = await requestAdminBackend(adminEndpoints.logout, { token, method: "POST" });
        if (payload.code !== "LOGOUT_SUCCESS")
          throw new ApiError("خروج از حساب تأیید نشد؛ دوباره تلاش کنید.", 502);
      } catch (error) {
        if (!(error instanceof ApiError && error.status === 401)) throw error;
      }
    }
    await clearAdminSession();
    return reply({ success: true, code: "LOGOUT_SUCCESS", message: "خروج با موفقیت انجام شد." });
  } catch (error) {
    return failed(error);
  }
}

export async function adminProfileResponse() {
  try {
    return reply({ success: true, data: await getAdminProfile() });
  } catch (error) {
    return failed(error);
  }
}
