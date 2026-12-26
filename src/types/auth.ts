export type RequestOtpInput = { mobile: string };

export type PasswordLoginInput = { mobile: string; password: string };

export type VerifyOtpInput = { mobile: string; code: string };

export type AuthSuccess = {
  success: true;
  message: string;
  code?: string;
};

// Matches the documented OTP_SEND success response; metadata remains opaque.
export type OtpSentResponse = {
  success: true;
  statusCode: 200;
  code: "OTP_SEND";
  message: string;
  data: null;
  errors: null;
  meta?: unknown;
};

export function isOtpSentResponse(value: unknown): value is OtpSentResponse {
  if (!value || typeof value !== "object") return false;
  const response = value as Record<string, unknown>;
  return (
    response.success === true &&
    response.statusCode === 200 &&
    response.code === "OTP_SEND" &&
    typeof response.message === "string" &&
    response.data === null &&
    response.errors === null
  );
}
