import type { SubscriptionPlan } from "./types";

export function readSubscriptionPlans(value: unknown): SubscriptionPlan[] {
  if (!Array.isArray(value)) throw new Error("Invalid subscription options");
  const plans = value.map((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) throw new Error("Invalid plan");
    const row = item as Record<string, unknown>;
    const text = (field: string) => {
      const value = row[field];
      if (typeof value !== "string" || !value.trim()) throw new Error("Missing plan field");
      return value.trim();
    };
    if (typeof row.level !== "number" || !Number.isSafeInteger(row.level) || row.level < 0)
      throw new Error("Invalid plan level");
    return { id: text("id"), code: text("code"), name: text("name"), level: row.level };
  });
  if (new Set(plans.map((plan) => plan.id)).size !== plans.length)
    throw new Error("Duplicate plan");
  return plans.sort((a, b) => a.level - b.level || a.name.localeCompare(b.name, "fa"));
}
