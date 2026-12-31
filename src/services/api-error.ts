import { userErrorMessage } from "@/lib/user-error-message";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
  ) {
    super(userErrorMessage(message));
    this.name = "ApiError";
  }
}

export function responseError(payload: unknown, status: number): ApiError {
  const body = payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {};
  const code = typeof body.code === "string" ? body.code : undefined;
  const raw =
    status >= 500
      ? "سرویس موقتاً در دسترس نیست؛ دوباره تلاش کنید."
      : typeof body.message === "string" && body.message.trim()
        ? body.message.trim()
        : status === 429
          ? "درخواست‌ها بیش از حد مجاز است؛ کمی بعد دوباره تلاش کنید."
          : "انجام درخواست ممکن نشد؛ دوباره تلاش کنید.";
  const message =
    raw === "ss"
      ? code === "USER_NOT_FOUND"
        ? "کاربری با این شماره پیدا نشد."
        : "انجام درخواست ممکن نشد؛ دوباره تلاش کنید."
      : raw;
  return new ApiError(message, status, code);
}
