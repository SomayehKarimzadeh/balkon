import { cookies } from "next/headers";
import { ApiError } from "@/services/api-error";
import { fetchProfileFromBackend } from "@/services/server/profile.service";

const headers = { "Cache-Control": "private, no-store" };

export async function POST() {
  const token = (await cookies()).get("balkon_token")?.value;
  if (!token) {
    return Response.json(
      { message: "برای مشاهده پروفایل ابتدا وارد شوید.", code: "UNAUTHENTICATED" },
      { status: 401, headers },
    );
  }
  try {
    const profile = await fetchProfileFromBackend(token);
    return Response.json({ success: true, data: profile }, { headers });
  } catch (error) {
    if (error instanceof ApiError) {
      const message =
        error.status === 401
          ? "نشست ورود شما معتبر نیست یا منقضی شده است. دوباره وارد شوید."
          : error.status === 403
            ? "شما مجوز مشاهده این پروفایل را ندارید."
            : error.message;
      return Response.json({ message, code: error.code }, { status: error.status, headers });
    }
    return Response.json({ message: "دریافت پروفایل با خطا مواجه شد." }, { status: 500, headers });
  }
}
