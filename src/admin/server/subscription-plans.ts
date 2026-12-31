import "server-only";
import { ApiError } from "@/services/api-error";
import { adminEndpoints, requestAdminBackend } from "./backend";
import { getAdminProfile } from "./profile";
import { readAdminToken } from "./session";
import { readSubscriptionPlans } from "../subscriptions/read-plans";

export async function subscriptionPlansResponse() {
  const headers = { "Cache-Control": "private, no-store" };
  try {
    await getAdminProfile();
    const token = await readAdminToken();
    if (!token) throw new ApiError("برای مشاهده پلن‌ها وارد پنل ادمین شوید.", 401);
    const response = await requestAdminBackend(adminEndpoints.subscriptionOptions, { token });
    let data;
    try {
      data = readSubscriptionPlans(response.data);
    } catch {
      throw new ApiError("اطلاعات پلن‌های اشتراک معتبر نیست؛ دوباره تلاش کنید.", 502);
    }
    return Response.json({ success: true, data }, { headers });
  } catch (error) {
    return Response.json(
      {
        success: false,
        message:
          error instanceof ApiError
            ? error.message
            : "پلن‌های اشتراک دریافت نشد؛ دوباره تلاش کنید.",
      },
      { status: error instanceof ApiError ? error.status : 500, headers },
    );
  }
}
