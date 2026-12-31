import { getJson } from "@/services/api";
import { ApiError } from "@/services/api-error";
import type {
  BuildingSubscription,
  SubscriptionInput,
} from "../subscriptions/building-subscription";
import { managementMutation } from "./management-mutation";

function path(id: string) {
  return `/api/admin/buildings/${encodeURIComponent(id)}/subscriptions`;
}
export async function getBuildingSubscriptions(id: string): Promise<BuildingSubscription[]> {
  const payload = (await getJson(path(id))) as { success?: boolean; data?: BuildingSubscription[] };
  if (payload?.success !== true || !Array.isArray(payload.data))
    throw new ApiError("اشتراک‌های ساختمان دریافت نشد.", 502);
  return payload.data;
}
export function saveSubscription(id: string, input: SubscriptionInput, subscriptionId?: string) {
  return managementMutation<BuildingSubscription>(
    `${path(id)}${subscriptionId ? `/${encodeURIComponent(subscriptionId)}` : ""}`,
    subscriptionId ? "PATCH" : "POST",
    input,
    !subscriptionId,
  );
}
export function cancelSubscription(id: string, subscriptionId: string) {
  return managementMutation<BuildingSubscription>(
    `${path(id)}/${encodeURIComponent(subscriptionId)}/cancel`,
    "POST",
  );
}
