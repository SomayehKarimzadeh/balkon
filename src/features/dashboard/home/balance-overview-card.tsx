"use client";

import { ArrowLeft, CalendarClock, ChevronDown, Landmark, RefreshCw } from "lucide-react";
import { amountText, countText } from "@/lib/dashboard-metrics";
import { isAccessDenied, useDashboardReport } from "../reports/use-dashboard-report";
import { DashboardCard } from "./dashboard-card";
import type { DashboardFinance } from "./dashboard-types";

type ChequeReport = {
  ranges: {
    key: string;
    label: string;
    status: "ready" | "unknown" | "unavailable";
    count?: number;
    amount?: string;
  }[];
};

export function BalanceOverviewCard({
  report,
  contextCode,
  canViewCheques,
  onFinance,
}: {
  report: DashboardFinance;
  contextCode: string;
  canViewCheques: boolean;
  onFinance: () => void;
}) {
  const cheques = useDashboardReport<ChequeReport>("cheques", contextCode, {}, canViewCheques);
  const after = report.balanceAfterCommitments;
  const ranges = cheques.data?.ranges.filter((range) => range.status !== "unavailable");
  const hasBalance = after !== null || report.totalBalance !== null;
  if (!hasBalance) return null;
  return (
    <DashboardCard
      title="موجودی ساختمان"
      label={after !== null ? "مانده پس از تعهد چک‌ها" : "کل موجودی بانک و صندوق"}
      value={after ?? report.totalBalance}
      unit="ریال"
      Icon={Landmark}
      dark
      badge="مالی"
      className="md:col-span-2 xl:col-span-1"
      details={[
        {
          label: "کل موجودی بانک و صندوق",
          value: after !== null ? report.totalBalance : null,
          unit: "ریال",
        },
        { label: "رزروشده برای چک‌ها", value: report.reservedChequeTotal, unit: "ریال" },
      ]}
      footer={
        <button
          type="button"
          onClick={onFinance}
          className="flex min-h-12 w-full items-center justify-between gap-2 rounded-xl border border-white/20 bg-white/10 px-3 text-base font-semibold transition hover:bg-white/15"
        >
          مشاهده امور مالی
          <ArrowLeft size={17} aria-hidden="true" />
        </button>
      }
    >
      {canViewCheques && !isAccessDenied(cheques.error) && (
        <details className="group mt-3 rounded-xl border border-white/15 bg-white/5 px-3 text-white">
          <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 text-sm font-semibold [&::-webkit-details-marker]:hidden">
            <CalendarClock size={18} aria-hidden="true" />
            پیگیری چک‌های صادرشده
            <ChevronDown
              size={16}
              aria-hidden="true"
              className="ms-auto transition-transform group-open:rotate-180 motion-reduce:transition-none"
            />
          </summary>
          <div className="border-t border-white/10 py-3 text-[#dcebec]">
            {cheques.isPending ? (
              <p role="status" className="text-sm leading-7">
                در حال دریافت سررسیدها…
              </p>
            ) : cheques.error ? (
              <div role="status">
                <p className="text-sm leading-7">اطلاعات چک‌ها دریافت نشد.</p>
                <button
                  type="button"
                  onClick={() => void cheques.refetch()}
                  className="mt-1 flex min-h-12 items-center gap-2 rounded-lg px-2 text-sm! font-semibold hover:bg-white/10"
                >
                  <RefreshCw size={15} aria-hidden="true" />
                  تلاش دوباره
                </button>
              </div>
            ) : (
              <dl className="divide-y divide-white/10">
                {ranges?.map((range) => (
                  <div key={range.key} className="py-2 first:pt-0 last:pb-0">
                    <dt className="text-sm! leading-6!">{range.label}</dt>
                    <dd className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm leading-6 tabular-nums">
                      {range.status === "unknown" ? (
                        <span>اطلاعات کامل دریافت نشد.</span>
                      ) : (
                        <>
                          <strong>{countText(range.count)} چک</strong>
                          <span aria-hidden="true">·</span>
                          <span className="min-w-0 [overflow-wrap:anywhere]">
                            <bdi>{amountText(range.amount)}</bdi> ریال
                          </span>
                        </>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </details>
      )}
    </DashboardCard>
  );
}
