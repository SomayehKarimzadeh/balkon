import { readRecord, readText, requiredText, readCount, readDate } from "../shared/read-data";
import type { BuildingRecord, BuildingDetail, BuildingManager } from "./types";

export function readBuilding(value: unknown, detail = false): BuildingRecord {
  const row = readRecord(value);
  const counts = row.counts == null ? {} : readRecord(row.counts);
  const area = (value: unknown) => {
    if (value == null) return null;
    if (typeof value === "number" && Number.isFinite(value) && value >= 0) return value;
    if (typeof value === "string" && /^\d+(?:\.\d+)?$/.test(value)) return value;
    throw new Error("Invalid area");
  };
  return {
    id: requiredText(detail ? row.id : row.uuid),
    name: requiredText(row.name),
    nameEn: readText(row.nameEn),
    code: readText(row.code),
    number: readText(row.number),
    status: readText(row.status),
    statusLabel: readText(row.statusLabel),
    type: readCount(row.type),
    typeLabel: readText(row.typeLabel),
    address: readText(row.address),
    city: readText(row.city),
    district: readText(row.district),
    phone: readText(row.phone),
    postalCode: readText(row.postalCode),
    totalLandArea: area(row.totalLandArea),
    totalBuiltArea: area(row.totalBuiltArea),
    constructionYear: readCount(row.constructionYear),
    totalFloorsCount: readCount(row.totalFloorsCount),
    counts: {
      units: readCount(counts.units),
      blocks: readCount(counts.blocks),
      memberships: readCount(counts.memberships),
    },
    createdAt: readDate(row.createdAt),
    updatedAt: readDate(row.updatedAt),
  };
}
export function readBuildings(value: unknown): BuildingRecord[] {
  if (!Array.isArray(value)) throw new Error("Invalid buildings");
  const items = value.map((item) => readBuilding(item));
  if (new Set(items.map((item) => item.id)).size !== items.length)
    throw new Error("Duplicate building");
  return items;
}
export function readBuildingDetail(value: unknown): BuildingDetail {
  const row = readRecord(value);
  const manager = (value: unknown): BuildingManager | null => {
    if (value == null) return null;
    const item = readRecord(value);
    return {
      fullName: readText(item.fullName),
      mobile: readText(item.mobile),
      start: readDate(item.startAt_G),
      end: readDate(item.endAt_G),
      verificationStatus: readText(item.verificationStatus),
    };
  };
  const plan = row.plan == null ? null : readRecord(row.plan);
  if (row.setupCompleted != null && typeof row.setupCompleted !== "boolean")
    throw new Error("Invalid setup state");
  if (row.memberships != null && !Array.isArray(row.memberships))
    throw new Error("Invalid memberships");
  const memberships =
    row.memberships == null
      ? null
      : (row.memberships as unknown[]).map((value) => {
          const item = readRecord(value);
          if (item.roles != null && !Array.isArray(item.roles))
            throw new Error("Invalid member roles");
          return {
            id: requiredText(item.id),
            fullName: readText(item.fullName),
            mobile: readText(item.mobile),
            joinedAt: readDate(item.joinedAt),
            roles: ((item.roles as unknown[] | null | undefined) ?? [])
              .map((role) => readText(readRecord(role).name))
              .filter((name): name is string => name !== null),
          };
        });
  return {
    ...readBuilding(row, true),
    unitCount: readCount(row.unitCount),
    elevatorCount: readCount(row.elevatorCount),
    setupCompleted: (row.setupCompleted as boolean | null | undefined) ?? null,
    plan: plan ? { name: readText(plan.name), code: readText(plan.code) } : null,
    primaryManager: manager(row.primaryManager),
    nextManager: manager(row.nextManager),
    memberships,
  };
}
