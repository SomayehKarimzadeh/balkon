import "server-only";
import { ApiError } from "@/services/api-error";
import { normalizeDigits } from "@/features/auth/shared/validation";
import { adminEndpoints, requestAdminBackend } from "./backend";
import {
  managementResponse,
  validIdentifier,
  readManagementBody,
  inputText,
  requireEmptyRequest,
} from "./management-response";
import { buildingFilters } from "./building-filters";
import { readBuildings, readBuildingDetail } from "../buildings/read-buildings";

export function buildingsResponse(request: Request) {
  return managementResponse(async (token) => {
    const response = await requestAdminBackend(adminEndpoints.buildings, {
      token,
      query: buildingFilters(request),
    });
    return readBuildings(response.data);
  });
}
export function buildingDetailResponse(id: string) {
  return managementResponse(async (token) => {
    validIdentifier(id);
    const response = await requestAdminBackend(`/api/v1/admin/buildings/${id}`, { token });
    const data = readBuildingDetail(response.data);
    if (data.id !== id) throw new ApiError("اطلاعات ساختمان انتخاب‌شده معتبر نیست.", 502);
    return data;
  });
}
export function createBuildingResponse(request: Request) {
  return managementResponse(
    async (token) => {
      const raw = await readManagementBody(request, [
        "name",
        "nameEn",
        "type",
        "phone",
        "address",
        "provinceId",
        "cityId",
        "city",
      ]);
      const body: Record<string, unknown> = {
        name: inputText(raw.name, "نام ساختمان", 200, true),
        nameEn: inputText(raw.nameEn, "نام انگلیسی", 50, true),
        phone: normalizeDigits(inputText(raw.phone, "تلفن تماس", 15, true)!),
      };
      if (raw.type != null) {
        if (![1, 2, 3, 4, 5, 100].includes(raw.type as number))
          throw new ApiError("نوع ساختمان معتبر نیست.", 422);
        body.type = raw.type;
      }
      for (const [key, label, max] of [
        ["address", "نشانی", 500],
        ["city", "شهر", 100],
      ] as const)
        if (key in raw) body[key] = inputText(raw[key], label, max);
      for (const key of ["provinceId", "cityId"])
        if (key in raw) {
          if (raw[key] != null && (!Number.isSafeInteger(raw[key]) || Number(raw[key]) < 1))
            throw new ApiError("استان یا شهر انتخاب‌شده معتبر نیست.", 422);
          body[key] = raw[key];
        }
      const response = await requestAdminBackend(adminEndpoints.buildings, {
        token,
        method: "POST",
        body,
        successStatus: 201,
      });
      if (
        response.code !== "CREATED" ||
        !response.data ||
        typeof response.data !== "object" ||
        !("id" in response.data) ||
        typeof response.data.id !== "string"
      )
        throw new ApiError("ثبت ساختمان تأیید نشد.", 502);
      try {
        return { id: validIdentifier(response.data.id) };
      } catch {
        throw new ApiError("شناسه ساختمان ثبت‌شده دریافت نشد.", 502);
      }
    },
    { request, mutation: true, created: true },
  );
}
export function changeBuildingSuspension(
  request: Request,
  id: string,
  action: "suspend" | "unsuspend",
) {
  return managementResponse(
    async (token) => {
      validIdentifier(id);
      await requireEmptyRequest(request);
      const response = await requestAdminBackend(`/api/v1/admin/buildings/${id}/${action}`, {
        token,
        method: "POST",
      });
      const row = response.data as Record<string, unknown> | null;
      if (response.code !== "UPDATED_SUCCESS" || row?.uuid !== id || typeof row.status !== "string")
        throw new ApiError("تغییر وضعیت ساختمان تأیید نشد.", 502);
      return { id, status: row.status };
    },
    { request, mutation: true },
  );
}
