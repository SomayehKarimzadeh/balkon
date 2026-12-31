import { readRecord, readText, requiredText, readDate } from "../shared/read-data";
import { readSubscriptionPlans } from "./read-plans";
import type { SubscriptionPlan } from "./types";

export type BuildingSubscription = {
  id: string;
  plan: SubscriptionPlan;
  status: string;
  effectiveStatus: string;
  startedAt: string;
  expiresAt: string | null;
  notes: string | null;
};
export type SubscriptionInput = {
  planId?: string;
  startedAt?: string;
  expiresAt?: string | null;
  notes?: string | null;
};
export function readBuildingSubscription(value: unknown): BuildingSubscription {
  const row = readRecord(value);
  if (!("expiresAt" in row)) throw new Error("Missing subscription expiry");
  return {
    id: requiredText(row.id),
    plan: readSubscriptionPlans([row.plan])[0],
    status: requiredText(row.status),
    effectiveStatus: requiredText(row.effectiveStatus),
    startedAt: requiredText(readDate(row.startedAt)),
    expiresAt: readDate(row.expiresAt),
    notes: readText(row.notes),
  };
}
export function readBuildingSubscriptions(value: unknown): BuildingSubscription[] {
  if (!Array.isArray(value)) throw new Error("Invalid subscriptions");
  const items = value.map(readBuildingSubscription);
  if (new Set(items.map((item) => item.id)).size !== items.length)
    throw new Error("Duplicate subscription");
  return items;
}
export const subscriptionStatusLabels: Record<string, string> = {
  scheduled: "زمان‌بندی‌شده",
  active: "فعال",
  expired: "منقضی‌شده",
  canceled: "باطل‌شده",
  suspended: "تعلیق‌شده",
};
