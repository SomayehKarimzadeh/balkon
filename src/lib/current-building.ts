import type { BuildingUnit, CurrentBuilding } from "@/types/current-building";
import { validCount } from "./dashboard-metrics";

function invalid(): never {
  throw new Error("مشخصات دریافتی ساختمان معتبر نیست.");
}
function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return invalid();
  return value as Record<string, unknown>;
}
function text(value: unknown): string | null {
  if (value == null || value === "") return null;
  if (typeof value !== "string") return invalid();
  return value.trim() || null;
}
function count(value: unknown): number | null {
  if (value == null) return null;
  if (!validCount(value)) return invalid();
  return value;
}
function area(value: unknown): string | null {
  if (value == null) return null;
  if (
    (typeof value !== "string" && typeof value !== "number") ||
    !/^\d+(?:\.\d+)?$/.test(String(value))
  )
    return invalid();
  return String(value);
}
function knownLabel(value: Record<string, unknown>, key: string, labelKey: string) {
  return value[key] == null ? null : text(value[labelKey]);
}
function unit(value: unknown): BuildingUnit {
  const item = record(value);
  const id = text(item.id);
  const number = text(item.number);
  if (!id || !number) return invalid();
  const floor =
    item.floor == null
      ? null
      : Number.isSafeInteger(item.floor)
        ? (item.floor as number)
        : invalid();
  let block = null;
  if (item.block != null) {
    const raw = record(item.block);
    const blockId = text(raw.id);
    if (!blockId) return invalid();
    block = { id: blockId, name: text(raw.name) };
  }
  return { id, number, floor, block, occupancy: text(item.occupancy) };
}

export function readCurrentBuilding(
  value: unknown,
  access: { additionalDetails: boolean; schematic: boolean },
): CurrentBuilding {
  const data = record(value);
  const id = text(data.id);
  if (!id) return invalid();
  const details = !access.additionalDetails || data.details == null ? {} : record(data.details);
  let schematic = null;
  if (access.schematic && data.schematic != null) {
    if (!Array.isArray(data.schematic)) return invalid();
    schematic = data.schematic.map(unit);
    if (new Set(schematic.map((item) => item.id)).size !== schematic.length) return invalid();
  }
  const documentStatus = text(
    typeof details.ownershipDocumentStatus === "string" ? details.ownershipDocumentStatus : null,
  );
  return {
    id,
    code: text(data.code),
    name: text(data.name),
    nameEn: text(data.nameEn),
    unitCount: count(data.unitCount),
    canViewAdditionalDetails: access.additionalDetails,
    typeLabel: knownLabel(data, "type", "typeLabel"),
    city: text(data.city),
    district: text(data.district),
    address: text(data.address),
    postalCode: text(data.postalCode),
    phone: text(data.phone),
    details: access.additionalDetails
      ? {
          totalLandArea: area(details.totalLandArea),
          totalBuiltArea: area(details.totalBuiltArea),
          constructionYear: count(details.constructionYear),
          totalFloorsCount: count(details.totalFloorsCount),
          totalUnitsCount: count(details.totalUnitsCount),
          elevatorCount: count(details.elevatorCount),
          structureTypeLabel: knownLabel(details, "structureType", "structureTypeLabel"),
          heatingSystemLabel: knownLabel(details, "heatingSystem", "heatingSystemLabel"),
          coolingSystemLabel: knownLabel(details, "coolingSystem", "coolingSystemLabel"),
          ownershipDocumentStatus:
            documentStatus && /[\u0600-\u06ff]/u.test(documentStatus) ? documentStatus : null,
        }
      : null,
    schematic,
  };
}
