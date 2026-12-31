export function readRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Invalid record");
  return value as Record<string, unknown>;
}
export function readText(value: unknown): string | null {
  if (value == null) return null;
  if (typeof value !== "string") throw new Error("Invalid text");
  return value.trim() || null;
}
export function requiredText(value: unknown): string {
  const text = readText(value);
  if (!text) throw new Error("Missing text");
  return text;
}
export function readCount(value: unknown): number | null {
  if (value == null) return null;
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0)
    throw new Error("Invalid count");
  return value;
}
export function readDate(value: unknown): string | null {
  const text = readText(value);
  if (text && !Number.isFinite(Date.parse(text))) throw new Error("Invalid date");
  return text;
}
