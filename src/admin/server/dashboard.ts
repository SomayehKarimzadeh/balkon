import "server-only";
import { ApiError } from "@/services/api-error";
import { adminEndpoints, requestAdminBackend } from "./backend";
import { getAdminProfile } from "./profile";
import { readAdminToken } from "./session";
import { readAdminDashboard } from "../dashboard/read-dashboard";

export async function adminDashboardResponse() {
  const headers = { "Cache-Control": "private, no-store" };
  try {
    await getAdminProfile();
    const token = await readAdminToken();
    if (!token) throw new ApiError("برای مشاهده داشبورد ادمین وارد حساب خود شوید.", 401);
    const response = await requestAdminBackend(adminEndpoints.dashboard, { token });
    let data;
    try {
      data = readAdminDashboard(response.data);
    } catch {
      throw new ApiError("اطلاعات داشبورد ادمین کامل یا معتبر نیست.", 502);
    }
    return Response.json({ success: true, data }, { headers });
  } catch (error) {
    return Response.json(
      {
        success: false,
        message:
          error instanceof ApiError ? error.message : "داشبورد ادمین دریافت نشد؛ دوباره تلاش کنید.",
      },
      { status: error instanceof ApiError ? error.status : 500, headers },
    );
  }
}
