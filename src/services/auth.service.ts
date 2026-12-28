import {
  normalizeDigits,
  normalizeMobile,
  validateMobile,
  validateOtp,
  validatePassword,
} from "@/features/auth/shared/validation";
import {
  isOtpSentResponse,
  type AuthSuccess,
  type PasswordLoginInput,
  type RequestOtpInput,
  type OtpSentResponse,
  type VerifyOtpInput,
} from "@/types/auth";
import { ApiError } from "./api-error";
import { postJson } from "./api";

export async function requestOtp(input: RequestOtpInput): Promise<OtpSentResponse> {
  const error = validateMobile(input.mobile);
  if (error) throw new ApiError(error, 422);
  const response = await postJson("/api/auth/otp", { mobile: normalizeMobile(input.mobile) });
  if (!isOtpSentResponse(response))
    throw new ApiError("پاسخ ارسال کد با قالب مورد انتظار مطابقت ندارد.", 502);
  return response;
}

function isAuthSuccess(value: unknown): value is AuthSuccess {
  if (!value || typeof value !== "object") return false;
  const response = value as Record<string, unknown>;
  return response.success === true && typeof response.message === "string";
}

export async function logout(): Promise<AuthSuccess> {
  const response = await postJson("/api/auth/logout", undefined);
  if (!isAuthSuccess(response) || response.code !== "LOGOUT_SUCCESS") {
    throw new ApiError("پاسخ خروج معتبر نیست.", 502);
  }
  return response;
}

export async function verifyOtp(input: VerifyOtpInput): Promise<AuthSuccess> {
  const error = validateMobile(input.mobile) ?? validateOtp(input.code);
  if (error) throw new ApiError(error, 422);
  let response: unknown;
  try {
    response = await postJson("/api/auth/otp/verify", {
      mobile: normalizeMobile(input.mobile),
      code: normalizeDigits(input.code.trim()),
    });
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401 && error.code === "UNAUTHORIZED") {
        throw new ApiError(
          "کد تأیید نامعتبر یا منقضی شده است. کد صحیح را وارد کنید یا کد جدید بگیرید.",
          error.status,
          error.code,
        );
      }
      if (error.status === 404 && error.code === "USER_NOT_FOUND") {
        throw new ApiError(
          "کاربری با این شماره موبایل یافت نشد. شماره موبایل خود را اصلاح کنید.",
          error.status,
          error.code,
        );
      }
    }
    throw error;
  }
  if (!isAuthSuccess(response)) {
    throw new ApiError("پاسخ تأیید کد معتبر نیست.", 502);
  }
  return response;
}

export async function loginWithPassword(input: PasswordLoginInput): Promise<AuthSuccess> {
  const mobileError = validateMobile(input.mobile);
  if (mobileError) throw new ApiError(mobileError, 422);
  const passwordError = validatePassword(input.password);
  if (passwordError) throw new ApiError(passwordError, 422);
  const response = await postJson("/api/auth/login", {
    mobile: normalizeMobile(input.mobile),
    password: input.password,
  });
  if (!isAuthSuccess(response))
    throw new ApiError("پاسخ ورود با قالب مورد انتظار مطابقت ندارد.", 502);
  return response;
}
