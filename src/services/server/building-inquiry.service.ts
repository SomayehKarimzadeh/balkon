import "server-only";
import { API_ENDPOINTS, getApiUrl } from "@/config/api";
import { normalizeMobile, validateMobile } from "@/features/auth/shared/validation";
import { uncertainInquiryMessage } from "@/features/landing/inquiry/submit-inquiry";
import { ApiError, responseError } from "@/services/api-error";

export async function createBuildingInquiry(request: Request) {
  let sending = false;
  const headers = { "Cache-Control": "private, no-store" };
  try {
    const origin = request.headers.get("origin");
    let sameOrigin = !origin;
    try {
      if (origin)
        sameOrigin =
          new URL(origin).host === (request.headers.get("host") ?? new URL(request.url).host);
    } catch {
      sameOrigin = false;
    }
    if (!sameOrigin || request.headers.get("sec-fetch-site") === "cross-site")
      throw new ApiError("درخواست باید از همین سایت ارسال شود.", 403);
    let raw;
    try {
      raw = await request.json();
    } catch {
      throw new ApiError("اطلاعات فرم معتبر نیست.", 400);
    }
    if (!raw || typeof raw !== "object" || Array.isArray(raw))
      throw new ApiError("اطلاعات فرم معتبر نیست.", 400);
    const text = (key: string, label: string, max: number, required = false) => {
      const value = raw[key] ?? "";
      if (typeof value !== "string") throw new ApiError(`${label} را به‌درستی وارد کنید.`, 422);
      const trimmed = value.trim();
      if (required && !trimmed) throw new ApiError(`${label} را وارد کنید.`, 422);
      if (Array.from(trimmed).length > max)
        throw new ApiError(`${label} باید حداکثر ${max.toLocaleString("fa-IR")} نویسه باشد.`, 422);
      return trimmed;
    };
    const input = {
      fullName: text("fullName", "نام و نام خانوادگی", 50, true),
      mobile: normalizeMobile(text("mobile", "شماره موبایل", 24, true)),
      building: text("building", "نام ساختمان", 100, true),
      position: text("position", "نقش شما در ساختمان", 50),
      address: text("address", "نشانی ساختمان", 300),
      requestForAdvice: raw.requestForAdvice ?? null,
    };
    const invalidMobile = validateMobile(input.mobile);
    if (invalidMobile) throw new ApiError(invalidMobile, 422);
    if (input.requestForAdvice !== null && typeof input.requestForAdvice !== "boolean")
      throw new ApiError("گزینه درخواست مشاوره معتبر نیست.", 422);
    const endpoint = getApiUrl(API_ENDPOINTS.buildingRequest);
    sending = true;
    // This submission is public. Never forward browser cookies or either account's token.
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(input),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(60000),
    });
    const payload = await response.json();
    if (!response.ok) throw responseError(payload, response.status);
    if (
      response.status !== 201 ||
      payload?.success !== true ||
      payload.statusCode !== 201 ||
      payload.code !== "CREATED"
    )
      throw new ApiError(uncertainInquiryMessage, 502);
    return Response.json(
      { success: true, message: "درخواست شما ثبت شد و در انتظار بررسی است." },
      { status: 201, headers },
    );
  } catch (error) {
    return Response.json(
      {
        success: false,
        message:
          sending && (!(error instanceof ApiError) || error.status >= 500)
            ? uncertainInquiryMessage
            : error instanceof ApiError
              ? error.message
              : "ارسال درخواست ممکن نشد؛ دوباره تلاش کنید.",
      },
      { status: error instanceof ApiError ? error.status : 502, headers },
    );
  }
}
