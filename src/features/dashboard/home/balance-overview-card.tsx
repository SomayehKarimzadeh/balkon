"use client";

import { ArrowLeft, CalendarClock, Landmark, RefreshCw } from "lucide-react";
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
      className="xl:row-span-2"
      details={[
        {
          label: "کل موجودی بانک و صندوق",
          value: after !== null ? report.totalBalance : null,
          unit: "ریال",
        },
        { label: "رزروشده برای چک‌ها", value: report.reservedChequeTotal, unit: "ریال" },
      ]}
      note={
        after !== null ? "تعهد چک‌ها در این مانده لحاظ شده و دوباره از آن کم نمی‌شود." : undefined
      }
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
        <div className="mt-4 rounded-2xl border border-[#e6d7b6] bg-[#fff7e8] p-4 text-[#76501c]">
          <h3 className="mb-2 flex items-center gap-2 text-sm! font-bold">
            <CalendarClock size={18} aria-hidden="true" />
            پیگیری چک‌های صادرشده
          </h3>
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
                className="mt-1 flex min-h-12 items-center gap-2 rounded-lg px-2 text-sm! font-semibold hover:bg-[#f3e7d0]"
              >
                <RefreshCw size={15} aria-hidden="true" />
                تلاش دوباره
              </button>
            </div>
          ) : (
            <dl className="divide-y divide-[#e9dcc2]">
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
      )}
    </DashboardCard>
  );
}
