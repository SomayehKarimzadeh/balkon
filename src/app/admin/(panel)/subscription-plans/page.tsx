import type { Metadata } from "next";
import { requireAdminProfile } from "@/admin/server/profile";
import { SubscriptionPlansScreen } from "@/admin/subscriptions/plans-screen";

export const metadata: Metadata = { title: "پلن‌های اشتراک" };
export default async function SubscriptionPlansPage() {
  await requireAdminProfile();
  return <SubscriptionPlansScreen />;
}
