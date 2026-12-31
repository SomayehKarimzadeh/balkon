import type { BuildingRequest } from "./types";
export function readBuildingRequests(value: unknown): BuildingRequest[] {
  if (!Array.isArray(value)) throw new Error("Invalid requests");
  const text = (value: unknown) => {
    if (value == null) return null;
    if (typeof value !== "string") throw new Error("Invalid request field");
    return value.trim() || null;
  };
  const items = value.map((value) => {
    if (!value || typeof value !== "object" || Array.isArray(value))
      throw new Error("Invalid request");
    const row = value as Record<string, unknown>;
    const id = text(row.uuid);
    if (!id) throw new Error("Missing request id");
    return {
      id,
      fullName: text(row.fullName),
      mobile: text(row.Mobile),
      building: text(row.building),
      position: text(row.location),
      address: text(row.address),
      date: text(row.date),
      status:
        typeof row.status === "string" && /[\u0600-\u06ff]/u.test(row.status) ? row.status : null,
      statusUpdatedAt: text(row.statusUpdatedAt),
    };
  });
  if (new Set(items.map((item) => item.id)).size !== items.length)
    throw new Error("Duplicate request");
  return items;
}
