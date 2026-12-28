import { Suspense } from "react";
import { BuildingOverview } from "@/features/dashboard/building/building-overview";
import type { Metadata } from "next";
import { redirect, notFound } from "next/navigation";
import { restoreSession } from "@/services/server/contexts.service";
import { routes } from "@/config/routes";
import { AccountPanel } from "@/features/dashboard/shell/account-panel";

export const metadata: Metadata = { title: "پنل ساختمان", robots: { index: false, follow: false } };
export default async function PanelPage({ params }: { params: Promise<{ role: string }> }) {
  const { role } = await params;
  if (role !== "manager" && role !== "resident") notFound();
  const selection = (await restoreSession())?.selection;
  const context = selection?.selectedContext;
  if (!selection || !context || !["MANAGEMENT", "RESIDENT"].includes(context.mode))
    redirect("/login?mode=live");
  const actual = context.mode === "MANAGEMENT" ? "manager" : "resident";
  if (role !== actual) redirect(routes.panel(actual));
  return (
    <AccountPanel key={context.contextCode} data={selection}>
      {context.mode === "MANAGEMENT" &&
        context.staffRoles.length === 1 &&
        context.staffRoles[0].toLowerCase() === "building_manager" && (
          <Suspense fallback={<p role="status">در حال دریافت آمار ساختمان…</p>}>
            <BuildingOverview />
          </Suspense>
        )}
    </AccountPanel>
  );
}
