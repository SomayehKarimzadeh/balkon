import "server-only";
import { ApiError } from "@/services/api-error";
import { requestAdminBackend } from "./backend";
import {
  managementResponse,
  validIdentifier,
  readManagementBody,
  requireEmptyRequest,
  inputText,
} from "./management-response";
import { validDateTime } from "../shared/date-time";
import {
  readBuildingSubscription,
  readBuildingSubscriptions,
} from "../subscriptions/building-subscription";

export function buildingSubscriptionsResponse(id: string, request: Request) {
  return managementResponse(async (token) => {
    validIdentifier(id);
    await requireEmptyRequest(request);
    const response = await requestAdminBackend(`/api/v1/admin/buildings/${id}/subscriptions`, {
      token,
    });
    return readBuildingSubscriptions(response.data);
  });
}
export function saveBuildingSubscription(
  request: Request,
  buildingId: string,
  subscriptionId?: string,
) {
  return managementResponse(
    async (token) => {
      validIdentifier(buildingId);
      if (subscriptionId) validIdentifier(subscriptionId);
      const body = await readManagementBody(request, ["planId", "startedAt", "expiresAt", "notes"]);
      if (!subscriptionId && (!body.planId || !body.startedAt))
        throw new ApiError("پلن و زمان شروع را انتخاب کنید.", 422);
      if (!Object.keys(body).length) throw new ApiError("حداقل یک تغییر وارد کنید.", 422);
      if ("planId" in body) {
        if (typeof body.planId !== "string") throw new ApiError("پلن معتبر انتخاب کنید.", 422);
        validIdentifier(body.planId);
      }
      if ("startedAt" in body && !validDateTime(body.startedAt))
        throw new ApiError("تاریخ و ساعت شروع معتبر نیست.", 422);
      if ("expiresAt" in body && body.expiresAt !== null && !validDateTime(body.expiresAt))
        throw new ApiError("تاریخ و ساعت پایان معتبر نیست.", 422);
      if (
        typeof body.startedAt === "string" &&
        typeof body.expiresAt === "string" &&
        body.expiresAt <= body.startedAt
      )
        throw new ApiError("زمان پایان باید بعد از شروع باشد.", 422);
      if ("notes" in body) body.notes = inputText(body.notes, "یادداشت اشتراک", 500);
      const response = await requestAdminBackend(
        `/api/v1/admin/buildings/${buildingId}/subscriptions${subscriptionId ? `/${subscriptionId}` : ""}`,
        {
          token,
          method: subscriptionId ? "PATCH" : "POST",
          body,
          successStatus: subscriptionId ? 200 : 201,
        },
      );
      if (response.code !== (subscriptionId ? "UPDATED_SUCCESS" : "CREATED"))
        throw new ApiError("ثبت اشتراک تأیید نشد.", 502);
      const data = readBuildingSubscription(response.data);
      if (subscriptionId && data.id !== subscriptionId)
        throw new ApiError("اشتراک انتخاب‌شده معتبر نیست.", 502);
      return data;
    },
    { request, mutation: true, created: !subscriptionId },
  );
}
export function cancelBuildingSubscription(
  request: Request,
  buildingId: string,
  subscriptionId: string,
) {
  return managementResponse(
    async (token) => {
      validIdentifier(buildingId);
      validIdentifier(subscriptionId);
      await requireEmptyRequest(request);
      const response = await requestAdminBackend(
        `/api/v1/admin/buildings/${buildingId}/subscriptions/${subscriptionId}/cancel`,
        { token, method: "POST" },
      );
      const data = readBuildingSubscription(response.data);
      if (
        response.code !== "UPDATED_SUCCESS" ||
        data.id !== subscriptionId ||
        data.status !== "canceled"
      )
        throw new ApiError("ابطال اشتراک تأیید نشد.", 502);
      return data;
    },
    { request, mutation: true },
  );
}
