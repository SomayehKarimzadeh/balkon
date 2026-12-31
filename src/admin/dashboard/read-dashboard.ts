import type { AdminBuilding, AdminDashboardData, AttentionBuildings } from "./types";

function invalid(): never {
  throw new Error("اطلاعات داشبورد ادمین کامل یا معتبر نیست.");
}
function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return invalid();
  return value as Record<string, unknown>;
}
function text(value: unknown) {
  if (value == null) return null;
  if (typeof value !== "string") return invalid();
  return value.trim() || null;
}
function count(value: unknown) {
  if (value == null) return null;
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) return invalid();
  return value;
}
function buildings(value: unknown): AdminBuilding[] | null {
  if (value == null) return null;
  if (!Array.isArray(value)) return invalid();
  const items = value.map((value) => {
    const item = record(value);
    const id = text(item.id);
    if (!id) return invalid();
    const status = item.status == null ? null : record(item.status);
    const createdAt = text(item.createdAt);
    if (createdAt && !Number.isFinite(Date.parse(createdAt))) return invalid();
    return {
      id,
      name: text(item.name),
      managerName: text(item.managerName),
      status: status ? { code: text(status.code), label: text(status.label) } : null,
      createdAt,
    };
  });
  if (new Set(items.map((item) => item.id)).size !== items.length) return invalid();
  return items;
}
function attention(value: unknown): AttentionBuildings {
  if (value == null) return { count: null, items: null };
  const data = record(value);
  return { count: count(data.count), items: buildings(data.items) };
}
export function readAdminDashboard(value: unknown): AdminDashboardData {
  const data = record(value);
  const summary = data.summary == null ? {} : record(data.summary);
  const groups = data.attention == null ? {} : record(data.attention);
  if (data.requestedBuildings != null && !Array.isArray(data.requestedBuildings)) return invalid();
  return {
    summary: {
      totalBuildings: count(summary.totalBuildings),
      buildingsNeedAttention: count(summary.buildingsNeedAttention),
      totalPeople: count(summary.totalPeople),
      totalBuildingManagers: count(summary.totalBuildingManagers),
    },
    attention: {
      waitingForCompletion: attention(groups.waitingForCompletion),
      withoutManager: attention(groups.withoutManager),
    },
    recentBuildings: buildings(data.recentBuildings),
    // Only the empty-array contract is documented; do not invent request-record fields.
    requestedBuildingsCount: Array.isArray(data.requestedBuildings)
      ? data.requestedBuildings.length
      : null,
  };
}
