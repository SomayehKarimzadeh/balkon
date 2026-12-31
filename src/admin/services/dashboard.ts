import { getJson } from "@/services/api";
import { ApiError } from "@/services/api-error";
import type { AdminDashboardData } from "../dashboard/types";

export async function getAdminDashboard(): Promise<AdminDashboardData> {
  const response = await getJson("/api/admin/dashboard");
  const body =
    response && typeof response === "object" ? (response as Record<string, unknown>) : {};
  if (body.success !== true || !body.data)
    throw new ApiError("داشبورد ادمین دریافت نشد؛ دوباره تلاش کنید.", 502);
  return body.data as AdminDashboardData;
}
