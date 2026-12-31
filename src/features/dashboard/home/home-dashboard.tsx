"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarDays, RefreshCw } from "lucide-react";
import { loadFinanceSummary } from "../finance/finance-summary";
import { TopChargeDebtors } from "../finance/top-charge-debtors";
import { useDashboardReport } from "../reports/use-dashboard-report";
import type { PanelAccess } from "../shell/panel-access";
import type { Destination } from "./manager-overview";
import { DashboardCards } from "./dashboard-cards";
import { DashboardActions } from "./dashboard-actions";
import type { DashboardOverview } from "./dashboard-types";

function SourceError({ label, retry }: { label: string; retry: () => void }) {
  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-warning-soft p-4 text-warning"
    >
      <p>{label} دریافت نشد؛ سایر اطلاعات در دسترس نمایش داده می‌شوند.</p>
      <button
        type="button"
        className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-line bg-surface px-4 font-semibold"
        onClick={retry}
      >
        <RefreshCw size={17} aria-hidden="true" />
        تلاش دوباره
      </button>
    </div>
  );
}

export function HomeDashboard({
  contextCode,
  financeEnabled,
  canViewCheques,
  onFinance,
  access,
  onNavigate,
}: {
  contextCode: string;
  financeEnabled: boolean;
  canViewCheques: boolean;
  onFinance: () => void;
  access: PanelAccess;
  onNavigate: (destination: Destination) => void;
}) {
  const query = new URLSearchParams({ contextCode }).toString() + "&";
  const finance = useQuery({
    queryKey: ["finance-summary", query],
    queryFn: ({ signal }) => loadFinanceSummary(query, signal),
    enabled: financeEnabled,
    retry: false,
    gcTime: 0,
  });
  const overview = useDashboardReport<DashboardOverview>("overview", contextCode);
  const report = !finance.error ? finance.data : undefined;
  const buildingOverview = !overview.error ? overview.data : undefined;
  const waiting = overview.isPending || (financeEnabled && finance.isPending);
  return (
    <section aria-label="خلاصه خانه مدیر" className="min-w-0 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {report && (
          <p className="flex flex-wrap items-center gap-2 text-sm leading-7 text-muted">
            <CalendarDays size={16} aria-hidden="true" />
            دوره مالی: <bdi>{report.range}</bdi>
          </p>
        )}
        <DashboardActions access={access} onNavigate={onNavigate} />
      </div>
      {finance.error && <SourceError label="گزارش مالی" retry={() => void finance.refetch()} />}
      {overview.error && <SourceError label="آمار ساختمان" retry={() => void overview.refetch()} />}
      {waiting && !report && !buildingOverview ? (
        <div role="status">
          <p className="mb-3 text-muted">در حال دریافت خلاصه ساختمان…</p>
          <div
            aria-hidden="true"
            className="grid animate-pulse gap-4 md:grid-cols-2 xl:grid-cols-4"
          >
            {[1, 2, 3, 4].map((index) => (
              <div key={index} className="h-64 rounded-[20px] border border-line bg-soft" />
            ))}
          </div>
        </div>
      ) : (
        <DashboardCards
          report={report}
          overview={buildingOverview}
          contextCode={contextCode}
          canViewCheques={canViewCheques}
          canViewRequests={access.ticketList}
          onFinance={onFinance}
          onRequests={() => onNavigate("tickets")}
        />
      )}
      {financeEnabled && report && (
        <details className="rounded-2xl border border-line bg-surface p-4">
          <summary className="min-h-12 cursor-pointer font-semibold text-link">
            جزئیات بدهکاران شارژ
          </summary>
          <TopChargeDebtors contextCode={contextCode} toDate={report.toDate} />
        </details>
      )}
    </section>
  );
}
