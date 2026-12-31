import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminLoginScreen } from "@/admin/auth/login-screen";
import { adminRoutes } from "@/admin/routes";
import { fetchAdminProfile } from "@/admin/server/profile";
import { readAdminChallenge, readAdminToken } from "@/admin/server/session";
import { ApiError } from "@/services/api-error";

export const metadata: Metadata = { title: "ورود مدیر سامانه" };
export default async function AdminLoginPage() {
  const token = await readAdminToken();
  let notice: string | undefined;
  let authenticated = false;
  if (token) {
    try {
      await fetchAdminProfile(token);
      authenticated = true;
    } catch (error) {
      notice =
        error instanceof ApiError && error.status < 500
          ? "نشست ادمین معتبر نیست؛ دوباره وارد شوید."
          : "بررسی نشست ادمین ممکن نشد؛ کمی بعد دوباره تلاش کنید.";
    }
  }
  if (authenticated) redirect(adminRoutes.home);
  const challenge = await readAdminChallenge();
  return <AdminLoginScreen initialMobile={challenge?.mobile} notice={notice} />;
}
