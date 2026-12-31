import "server-only";
import { ApiError } from "@/services/api-error";
import { getAdminProfile } from "./profile";
import { readAdminToken } from "./session";
import { adminEndpoints, requestAdminBackend } from "./backend";
import { readBuildingRequests } from "../building-requests/read-requests";

const headers = { "Cache-Control": "private, no-store" };
function failure(error: unknown, updating = false) {
  const uncertain = updating && (!(error instanceof ApiError) || error.status >= 500);
  return Response.json(
    {
      success: false,
      message: uncertain
        ? "نتیجه تغییر وضعیت مشخص نشد؛ فهرست را به‌روزرسانی کنید و پیش از تلاش دوباره وضعیت را بررسی کنید."
        : error instanceof ApiError
          ? error.message
          : "دریافت درخواست‌ها انجام نشد؛ دوباره تلاش کنید.",
    },
    { status: error instanceof ApiError ? error.status : 500, headers },
  );
}
export async function updateBuildingRequestStatus(request: Request, id: string) {
  let updating = false;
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
    const token = await adminToken();
    let body;
    try {
      body = await request.json();
    } catch {
      throw new ApiError("اطلاعات تغییر وضعیت معتبر نیست.", 400);
    }
    // Only approval has a documented numeric value. Other states must not be guessed.
    if (!body || body.status !== 1) throw new ApiError("وضعیت انتخاب‌شده معتبر نیست.", 422);
    if (!/^[a-zA-Z0-9-]{1,100}$/.test(id))
      throw new ApiError("درخواست انتخاب‌شده معتبر نیست.", 400);
    const list = await requestAdminBackend(adminEndpoints.buildingRequests, { token });
    const items = readBuildingRequests(list.data);
    if (!items.some((item) => item.id === id))
      throw new ApiError("درخواست انتخاب‌شده پیدا نشد؛ فهرست را تازه کنید.", 404);
    updating = true;
    const result = await requestAdminBackend(
      `/api/v1/admin/building_request/${encodeURIComponent(id)}/status`,
      { token, method: "PATCH", body: { status: 1 } },
    );
    if (result.code !== "UPDATED_SUCCESS") throw new ApiError("تغییر وضعیت تأیید نشد.", 502);
    return Response.json({ success: true, message: "درخواست متقاضی تأیید شد." }, { headers });
  } catch (error) {
    return failure(error, updating);
  }
}
async function adminToken() {
  await getAdminProfile();
  const token = await readAdminToken();
  if (!token) throw new ApiError("برای مدیریت درخواست‌ها وارد پنل ادمین شوید.", 401);
  return token;
}
export async function buildingRequestsResponse() {
  try {
    const token = await adminToken();
    const payload = await requestAdminBackend(adminEndpoints.buildingRequests, { token });
    let data;
    try {
      data = readBuildingRequests(payload.data);
    } catch {
      throw new ApiError("اطلاعات درخواست‌های ساختمان معتبر نیست.", 502);
    }
    return Response.json({ success: true, data }, { headers });
  } catch (error) {
    return failure(error);
  }
}
