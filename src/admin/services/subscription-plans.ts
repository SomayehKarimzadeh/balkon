import { getJson } from "@/services/api";
import { ApiError } from "@/services/api-error";
import { readSubscriptionPlans } from "../subscriptions/read-plans";

export async function getSubscriptionPlans() {
  const response = await getJson("/api/admin/subscription-plans");
  const payload =
    response && typeof response === "object" ? (response as Record<string, unknown>) : {};
  try {
    if (payload.success !== true) throw new Error("Unsuccessful plan response");
    return readSubscriptionPlans(payload.data);
  } catch {
    throw new ApiError("اطلاعات پلن‌های اشتراک معتبر نیست؛ دوباره تلاش کنید.", 502);
  }
}
