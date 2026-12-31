import "server-only";
import { cookies } from "next/headers";
import { API_ENDPOINTS, getApiUrl } from "@/config/api";
import { readCurrentBuilding } from "@/lib/current-building";
import { ApiError, responseError } from "@/services/api-error";
import { panelAccess } from "@/features/dashboard/shell/panel-access";
import { contextErrorResponse, fetchContexts } from "./contexts.service";

export async function currentBuildingResponse(request: Request) {
  try {
    const token = (await cookies()).get("balkon_token")?.value;
    if (!token) throw new ApiError("برای مشاهده مشخصات ساختمان وارد حساب خود شوید.", 401);
    const { data } = await fetchContexts(token);
    const selected = data.selectedContext;
    if (!selected || selected.contextCode !== new URL(request.url).searchParams.get("contextCode"))
      throw new ApiError("ساختمان انتخاب‌شده تغییر کرده است. صفحه را تازه‌سازی کنید.", 403);
    const access = panelAccess({ ...data, selectedContext: selected }, Date.now());
    if (!access.building)
      throw new ApiError("مشاهده مشخصات ساختمان در دسترسی فعلی فعال نیست.", 403);
    const upstream = await fetch(getApiUrl(API_ENDPOINTS.currentBuilding), {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        "X-Context-Code": selected.contextCode,
      },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    });
    let payload;
    try {
      payload = await upstream.json();
    } catch {
      throw new ApiError("پاسخ مشخصات ساختمان قابل‌خواندن نیست.", 502);
    }
    if (!upstream.ok) throw responseError(payload, upstream.status);
    if (payload?.success === false) {
      const status =
        Number.isInteger(payload.statusCode) &&
        payload.statusCode >= 400 &&
        payload.statusCode <= 599
          ? payload.statusCode
          : 400;
      throw responseError(payload, status);
    }
    if (payload?.success !== true) throw new ApiError("مشخصات ساختمان دریافت نشد.", 502);
    let building;
    try {
      building = readCurrentBuilding(payload.data, {
        additionalDetails: access.additionalBuildingDetails,
        schematic: access.buildingSchematic,
      });
    } catch {
      throw new ApiError("مشخصات دریافتی ساختمان کامل یا معتبر نیست.", 502);
    }
    if (selected.buildingId && building.id !== selected.buildingId)
      throw new ApiError("مشخصات دریافت‌شده متعلق به ساختمان انتخاب‌شده نیست.", 502);
    return Response.json(
      { success: true, data: building },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return contextErrorResponse(
      error instanceof ApiError
        ? error
        : new ApiError(
            "ارتباط با سرویس مشخصات ساختمان برقرار نشد؛ دوباره تلاش کنید.",
            error instanceof Error && error.name === "TimeoutError" ? 504 : 502,
          ),
    );
  }
}
