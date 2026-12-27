export function integerAmount(value: unknown): bigint | null {
  return typeof value === "string" && /^-?\d+$/.test(value) ? BigInt(value) : null;
}

export function validCount(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

export function amountText(value: unknown): string | null {
  const amount = integerAmount(value);
  return amount === null ? null : amount.toLocaleString("fa-IR");
}

export function countText(value: unknown): string | null {
  return validCount(value) ? value.toLocaleString("fa-IR") : null;
}

export function certainVacant(building: Record<string, unknown>): number | null {
  const values = [
    building.unitsCount,
    building.occupiedUnitsCount,
    building.needsReviewUnitsCount,
    building.unknownOccupancyUnitsCount,
  ];
  if (!values.every(validCount)) return null;
  const vacant = values[0] - values[1] - values[2] - values[3];
  return vacant >= 0 ? vacant : null;
}

export function localDay(timestamp: string): string | null {
  if (!Number.isFinite(Date.parse(timestamp))) return null;
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(timestamp));
}

export function shiftDay(day: string, offset: number): string {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

export function openDays(createdAt: string, checkedAt: string): number | null {
  const from = localDay(createdAt),
    to = localDay(checkedAt);
  if (!from || !to) return null;
  return Math.max(0, Math.round((Date.parse(to) - Date.parse(from)) / 86400000));
}
