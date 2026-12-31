import { getJson } from "@/services/api";
import { ApiError } from "@/services/api-error";
import type { BuildingRecord, BuildingDetail, CreateBuildingInput } from "../buildings/types";
import { managementMutation } from "./management-mutation";

async function getData<T>(path: string): Promise<T> {
  const payload = (await getJson(path)) as { success?: boolean; data?: T };
  if (payload?.success !== true || payload.data == null)
    throw new ApiError("اطلاعات ساختمان دریافت نشد.", 502);
  return payload.data;
}
export function getBuildings(query: string) {
  return getData<BuildingRecord[]>(`/api/admin/buildings?${query}`);
}
export function getBuilding(id: string) {
  return getData<BuildingDetail>(`/api/admin/buildings/${encodeURIComponent(id)}`);
}
export function createBuilding(input: CreateBuildingInput) {
  return managementMutation<{ id: string }>("/api/admin/buildings", "POST", input, true);
}
export function setBuildingSuspended(id: string, suspended: boolean) {
  return managementMutation(
    `/api/admin/buildings/${encodeURIComponent(id)}/${suspended ? "suspend" : "unsuspend"}`,
    "POST",
  );
}
