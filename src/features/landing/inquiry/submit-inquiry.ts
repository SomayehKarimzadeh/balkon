import { ApiError, responseError } from "@/services/api-error";
import type { BuildingInquiryInput } from "./types";

export const uncertainInquiryMessage =
  "نتیجه ارسال مشخص نشد؛ پیش از ارسال دوباره کمی صبر کنید یا با پشتیبانی پیگیری کنید.";

export async function submitBuildingInquiry(input: BuildingInquiryInput) {
  let response;
  let payload;
  try {
    response = await fetch("/api/building-requests", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      credentials: "omit",
      cache: "no-store",
      body: JSON.stringify(input),
      signal: AbortSignal.timeout(65000),
    });
    payload = await response.json();
  } catch {
    throw new ApiError(uncertainInquiryMessage, 502);
  }
  if (response.status >= 500) throw new ApiError(uncertainInquiryMessage, response.status);
  if (!response.ok) throw responseError(payload, response.status);
  if (response.status !== 201 || payload?.success !== true)
    throw new ApiError(uncertainInquiryMessage, 502);
}
