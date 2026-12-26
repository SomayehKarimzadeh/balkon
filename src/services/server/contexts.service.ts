import { cookies } from "next/headers";
import "server-only";
import { API_ENDPOINTS, getApiUrl } from "@/config/api";
import { ApiError, responseError } from "@/services/api-error";
import { readContextState } from "@/types/building-context";

async function requestContexts(
  token: string,
  contextCode?: string,
): Promise<Record<string, unknown>> {
  const selecting = contextCode !== undefined;
  let endpoint: URL;
  try {
    endpoint = getApiUrl(selecting ? API_ENDPOINTS.selectContext : API_ENDPOINTS.contexts);
  } catch {
    throw new ApiError("تنظیمات سرویس ساختمان معتبر نیست.", 503);
  }
  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: selecting ? "POST" : "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        ...(selecting ? { "Content-Type": "application/json" } : {}),
      },
      body: selecting ? JSON.stringify({ contextCode }) : undefined,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(15_000),
    });
  } catch (error) {
    throw new ApiError(
      "ارتباط با سرویس ساختمان برقرار نشد.",
      error instanceof Error && error.name === "TimeoutError" ? 504 : 502,
    );
  }
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    if (!response.ok) throw responseError(null, response.status);
    throw new ApiError("پاسخ سرویس ساختمان معتبر نیست.", 502);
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
  if (body.success !== true) throw new ApiError("پاسخ سرویس ساختمان معتبر نیست.", 502);
  return body;
}

export async function fetchContexts(token: string, contextCode?: string) {
  const response = await requestContexts(token, contextCode);
  if (
    contextCode !== undefined &&
    (response.statusCode !== 200 || response.code !== "SUCCESS_READ_DATA")
  )
    throw new ApiError("انتخاب ساختمان تأیید نشد. دوباره تلاش کنید.", 502);
  const contexts = readContextState(response.data);
  if (!contexts) throw new ApiError("فهرست ساختمان‌های دریافتی معتبر نیست.", 502);
  if (contextCode !== undefined) {
    const raw = response.data;
    if (
      !raw ||
      typeof raw !== "object" ||
      !("selectedContext" in raw) ||
      !("availableContexts" in raw) ||
      !Array.isArray(raw.availableContexts) ||
      (raw.selectedContext !== null && contexts.selectedContext?.contextCode !== contextCode)
    )
      throw new ApiError("اطلاعات ساختمان انتخاب‌شده معتبر نیست.", 502);
  }
  return {
    success: true,
    statusCode: 200,
    code: response.code,
    message: response.message,
    errors: response.errors ?? null,
    meta: response.meta,
    data: contexts,
  };
}

export function contextErrorResponse(error: unknown) {
  const status = error instanceof ApiError ? error.status : 500;
  const message =
    status === 401
      ? "نشست ورود منقضی شده است. دوباره وارد شوید."
      : error instanceof ApiError
        ? error.message
        : "خطا در دریافت اطلاعات ساختمان.";
  return Response.json(
    {
      success: false,
      statusCode: status,
      data: null,
      message,
      code: error instanceof ApiError ? error.code : undefined,
    },
    { status, headers: { "Cache-Control": "private, no-store" } },
  );
}

export async function restoreSession() {
  const jar = await cookies();
  const token = jar.get("balkon_token")?.value;
  if (!token) return null;
  try {
    const { data: state } = await fetchContexts(token);
    const selection = state.selectedContext
      ? { ...state, selectedContext: state.selectedContext }
      : undefined;
    return { state, selection };
  } catch (error) {
    // Let the context picker offer a retry during an outage.
    return error instanceof ApiError && error.status === 401
      ? null
      : { selection: undefined, state: undefined };
  }
}
