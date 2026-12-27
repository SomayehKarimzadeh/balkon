"use client";

import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CircleDollarSign,
  Coins,
  FileText,
  HandCoins,
  House,
  Landmark,
  ReceiptText,
  UsersRound,
  Wallet,
} from "lucide-react";
import { certainVacant, countText } from "@/lib/dashboard-metrics";
import { loadFinanceSummary } from "./finance-summary";
import { useDashboardReport } from "./use-dashboard-report";

type FinanceReport = Awaited<ReturnType<typeof loadFinanceSummary>>;
type SnapshotAction =
  "finance" | "income" | "expense" | "building" | "tickets" | "debtors" | "charge";

export function BuildingLineArt({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 240 180" fill="none" className={className}>
      <g stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
        <path d="M53 165V65l66-33 48 36v97M119 32v133M53 65l66 22 48-19M53 100l66 18 48-16M53 133l66 14 48-12M72 165V89l28 9v67M133 89v76M152 80v85M25 168h182M53 165l66 7 48-7" />
        <path d="M23 162v-36m0 16c-23-8-12-27-5-27-4-18 17-17 13 0 15 3 12 23-8 27M190 169v-23m0 8c-17-5-14-19-7-21-2-14 14-14 13 0 14 7 9 19-6 21" />
        <path d="M38 169l15-4M167 165l41 5" />
      </g>
    </svg>
  );
}

export function DashboardSnapshot({
  report,
  building,
  openTickets,
  contextCode,
  canViewCheques,
  canIncome,
  canExpense,
  canCharge,
  canTickets,
  canBuilding,
  canReports,
  onNavigate,
}: {
  report?: FinanceReport;
  building?: Record<string, unknown> | null;
  openTickets?: number | null;
  contextCode: string;
  canViewCheques: boolean;
  canIncome: boolean;
  canExpense: boolean;
  canCharge: boolean;
  canTickets: boolean;
  canBuilding: boolean;
  canReports: boolean;
  onNavigate: (action: SnapshotAction) => void;
}) {
  const cheques = useDashboardReport<{ ranges: { key: string; status: string; count?: number }[] }>(
    "cheques",
    contextCode,
    undefined,
    canViewCheques,
  );
  const overdueCheques = cheques.data?.ranges.find((range) => range.key === "overdue");
  const metrics = report?.dashboard;
  const collectionRate = report?.chart.collectionRate;
  const rate =
    collectionRate == null || !Number.isFinite(collectionRate) ? null : Math.max(0, collectionRate);
  const filledRate = Math.min(100, rate ?? 0);
  const actions = [
    {
      title: "ثبت هزینه",
      Icon: ReceiptText,
      allowed: canExpense,
      action: "expense" as const,
      tone: "text-amber-700",
    },
    {
      title: "ثبت دریافت",
      Icon: Coins,
      allowed: canIncome,
      action: "income" as const,
      tone: "text-emerald-700",
    },
    {
      title: "صدور شارژ",
      Icon: FileText,
      allowed: canCharge,
      action: "charge" as const,
      tone: "text-[#102b46]",
    },
  ].filter((action) => action.allowed);
  const money = [
    {
      title: "مطالبات",
      value: metrics?.debt.total,
      Icon: HandCoins,
      tone: "bg-rose-50 text-rose-700",
    },
    {
      title: "شارژ وصول‌شده",
      value: metrics?.charges.collected,
      Icon: Coins,
      tone: "bg-emerald-50 text-emerald-700",
    },
    {
      title: "خروجی حساب‌ها در دوره",
      value: metrics?.flow.outgoing,
      Icon: ReceiptText,
      tone: "bg-amber-50 text-amber-700",
    },
  ].filter((item) => item.value != null);
  const buildingMetrics = building
    ? [
        {
          title: "کل واحدها",
          value: countText(building.unitsCount),
          Icon: Building2,
          tone: "text-blue-700",
        },
        {
          title: "دارای سکنه",
          value: countText(building.occupiedUnitsCount),
          Icon: House,
          tone: "text-emerald-700",
        },
        {
          title: "خالی قطعی",
          value: countText(certainVacant(building)),
          Icon: House,
          tone: "text-amber-700",
        },
        {
          title: "افراد بدون خانواده",
          value: countText(building.peopleCountWithoutFamily),
          Icon: UsersRound,
          tone: "text-violet-700",
        },
      ].filter((item) => item.value !== null)
    : [];
  const followUps = [
    {
      title: "چک‌های سررسیدگذشته",
      value: overdueCheques?.status === "ready" ? countText(overdueCheques.count) : null,
      allowed: canViewCheques,
      action: "finance" as const,
      Icon: Wallet,
      tone: "bg-rose-50 text-rose-700",
    },
    {
      title: "درخواست‌های باز",
      value: countText(openTickets),
      allowed: canTickets,
      action: "tickets" as const,
      Icon: FileText,
      tone: "bg-amber-50 text-amber-700",
    },
    {
      title: "واحدهای بدهکار",
      value: metrics?.debt.debtorUnits ?? null,
      allowed: canReports,
      action: "debtors" as const,
      Icon: Coins,
      tone: "bg-emerald-50 text-emerald-700",
    },
  ].filter((item) => item.allowed && item.value !== null);
  return (
    <div dir="rtl" className="grid min-w-0 gap-3 text-right lg:grid-cols-12 lg:gap-4">
      {actions.length > 0 && (
        <div className="order-2 grid grid-cols-3 gap-2 lg:order-0 lg:col-span-12 lg:-mt-[60px] lg:flex lg:justify-end lg:self-start">
          {actions.map(({ title, Icon, action, tone }) => (
            <button
              key={title}
              type="button"
              onClick={() => onNavigate(action)}
              className="flex min-h-[78px] min-w-0 flex-col items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-2 py-2 text-sm! font-bold! text-[#101f30] shadow-sm hover:border-slate-400 lg:min-h-12 lg:flex-row lg:gap-2 lg:px-4"
            >
              <Icon size={24} className={tone} aria-hidden="true" />
              {title}
            </button>
          ))}
        </div>
      )}
      {report && (report.totalBalance !== null || report.balanceAfterCommitments !== null) && (
        <section
          aria-label="وضعیت مالی ساختمان"
          className="relative order-1 min-h-[160px] overflow-hidden rounded-2xl bg-linear-to-bl from-[#102b46] to-[#071b2e] p-5 text-white shadow-sm lg:order-1 lg:col-span-3 lg:min-h-[174px]"
        >
          <BuildingLineArt className="pointer-events-none absolute -bottom-1 -left-3 h-32 w-40 text-[#f4dfb9]/60 lg:-left-4 lg:h-20 lg:w-28 lg:text-[#f4dfb9]/30" />
          <div className="relative z-10 flex items-center gap-2">
            <Landmark size={23} className="text-[#f4dfb9]" />
            <h2 className="font-bold">موجودی ساختمان</h2>
          </div>
          <p className="relative z-10 mt-3 max-w-full text-[clamp(1.5rem,2.1vw,2rem)]! font-extrabold leading-normal! tabular-nums [overflow-wrap:anywhere]">
            <bdi>{report.totalBalance ?? report.balanceAfterCommitments}</bdi>
          </p>
          <p className="relative z-10 text-sm text-slate-200">
            ریال{report.totalBalance === null ? " · پس از تعهد چک‌ها" : " · بانک و صندوق"}
          </p>
        </section>
      )}
      {money.length > 0 && (
        <section
          aria-label="خلاصه مالی خانه"
          className="order-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:order-2 lg:col-span-9 lg:grid lg:grid-cols-3 lg:gap-4 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none"
        >
          <h2 className="mb-2 flex items-center gap-2 font-bold lg:hidden">
            <Coins size={23} />
            خلاصه مالی
          </h2>
          {report && (
            <p className="mb-2 text-sm text-slate-500 lg:hidden">دوره مالی: {report.range}</p>
          )}
          {money.map(({ title, value, Icon, tone }) => (
            <div
              key={title}
              className="flex min-w-0 items-center justify-between gap-3 border-b border-slate-100 py-2 last:border-b-0 lg:flex-col lg:items-stretch lg:justify-start lg:gap-4 lg:rounded-2xl lg:border lg:border-slate-200 lg:bg-white lg:p-4 lg:shadow-sm"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className={`grid size-8 shrink-0 place-items-center rounded-lg lg:size-10 ${tone}`}
                >
                  <Icon size={21} aria-hidden="true" />
                </span>
                <h3 className="text-sm! font-bold leading-6">{title}</h3>
              </div>
              <p className="shrink-0 text-base! font-extrabold tabular-nums lg:shrink lg:text-[clamp(1.3rem,1.9vw,1.8rem)]! [overflow-wrap:anywhere]">
                <bdi>{value}</bdi>
                <span className="ms-1 text-sm font-normal lg:mt-1 lg:block lg:ms-0">ریال</span>
              </p>
            </div>
          ))}
          {rate !== null && (
            <div className="mt-3 flex items-center gap-3 border-t border-slate-100 pt-3 lg:hidden">
              <span className="shrink-0 text-sm font-bold">وصول شارژ</span>
              <strong className="text-emerald-700">
                {rate.toLocaleString("fa-IR", { maximumFractionDigits: 1 })}٪
              </strong>
              <progress
                aria-label="نسبت وصول شارژ"
                value={filledRate}
                max={100}
                className="h-2 w-full min-w-0 overflow-hidden rounded-full accent-emerald-600"
              />
            </div>
          )}
        </section>
      )}
      {metrics && metrics.flow.incoming !== null && metrics.flow.outgoing !== null && (
        <section
          aria-label="مقایسه گردش پول"
          className="order-5 hidden min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:order-3 lg:col-span-7 lg:block"
        >
          <h2 className="flex items-center gap-2 font-bold">
            <CircleDollarSign size={23} />
            ورودی و خروجی حساب‌ها
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {report?.range} · بدون انتقال داخلی و افتتاحیه
          </p>
          {report?.chart.isCashFlowEmpty && (
            <p className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
              در این بازه گردش مالی ثبت نشده است.
            </p>
          )}
          <div
            className="mt-4 grid grid-cols-2 gap-4"
            role="img"
            aria-label={`ورودی ${metrics.flow.incoming} ریال و خروجی ${metrics.flow.outgoing} ریال`}
          >
            {[
              {
                title: "ورودی",
                value: metrics.flow.incoming,
                percent: report?.chart.incomingPercent ?? 0,
                color: "text-[#143450]",
              },
              {
                title: "خروجی",
                value: metrics.flow.outgoing,
                percent: report?.chart.outgoingPercent ?? 0,
                color: "text-[#dba950]",
              },
            ].map((item) => (
              <div
                key={item.title}
                className={
                  report?.chart.isCashFlowEmpty
                    ? "min-w-0 rounded-xl bg-slate-50 p-3 text-center"
                    : "min-w-0 text-center"
                }
              >
                {!report?.chart.isCashFlowEmpty && (
                  <svg
                    viewBox="0 0 100 110"
                    className={`mx-auto h-28 w-full ${item.color}`}
                    aria-hidden="true"
                  >
                    <path d="M0 105H100M0 55H100M0 5H100" stroke="#e9edf2" strokeDasharray="3 3" />
                    <rect
                      x="30"
                      y={105 - item.percent}
                      width="40"
                      height={item.percent}
                      rx="5"
                      fill="currentColor"
                    />
                  </svg>
                )}
                <span className="text-sm">{item.title}</span>
                <p className="text-base! font-bold tabular-nums [overflow-wrap:anywhere]">
                  <bdi>{item.value}</bdi> <small>ریال</small>
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
      {(rate !== null || metrics?.charges.issued != null) && (
        <section
          aria-label="وضعیت وصول شارژ"
          className="order-5 hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:order-4 lg:col-span-5 lg:block"
        >
          <h2 className="font-bold">وضعیت وصول شارژ</h2>
          {rate !== null ? (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-5">
              <div className="relative size-40 shrink-0">
                <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden="true">
                  <circle cx="60" cy="60" r="48" fill="none" stroke="#f5e5c7" strokeWidth="13" />
                  <circle
                    cx="60"
                    cy="60"
                    r="48"
                    fill="none"
                    stroke="#118575"
                    strokeWidth="13"
                    strokeDasharray={`${filledRate * 3.01593} 301.593`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <strong className="text-3xl tabular-nums">
                    {rate.toLocaleString("fa-IR", { maximumFractionDigits: 1 })}٪
                  </strong>
                  <span className="text-sm">وصول‌شده</span>
                </div>
              </div>
              <div className="grid gap-3 text-sm">
                <span className="flex items-center gap-2">
                  <span className="size-3 rounded bg-[#118575]" />
                  وصول‌شده
                </span>
                <span className="flex items-center gap-2">
                  <span className="size-3 rounded bg-[#f5e5c7]" />
                  باقی‌مانده
                </span>
              </div>
            </div>
          ) : (
            <div className="mt-4 flex flex-col items-center justify-center gap-3 rounded-xl bg-slate-50 px-4 py-5 text-center">
              <span className="grid size-12 place-items-center rounded-2xl bg-white text-slate-400 ring-1 ring-slate-200">
                <ReceiptText size={25} aria-hidden="true" />
              </span>
              <p className="text-sm text-slate-600">
                {report?.chart.hasIssuedCharges === false
                  ? "در این دوره هنوز شارژی صادر نشده است."
                  : "اطلاعات وصول شارژ این دوره کامل نیست."}
              </p>
              <p className="text-sm text-slate-500">
                شارژ صادرشده: <bdi className="font-bold text-brand">{metrics?.charges.issued}</bdi>{" "}
                ریال
              </p>
            </div>
          )}
        </section>
      )}
      {followUps.length > 0 && (
        <section
          aria-label="نیازمند پیگیری"
          className="order-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:order-5 lg:col-span-6 lg:p-5"
        >
          <h2 className="mb-2 flex items-center gap-2 font-bold">
            <AlertTriangle size={22} />
            نیازمند پیگیری
          </h2>
          {followUps.map(({ title, value, action, Icon, tone }) => (
            <button
              key={title}
              type="button"
              onClick={() => onNavigate(action)}
              className="flex min-h-12 w-full items-center gap-2 border-b border-slate-100 py-2 text-start last:border-b-0 hover:bg-slate-50"
            >
              <Icon size={21} className={tone.split(" ")[1]} aria-hidden="true" />
              <span className="min-w-0 flex-1 text-sm font-semibold">{title}</span>
              <strong className={`min-w-8 rounded-lg px-2 text-center tabular-nums ${tone}`}>
                {value}
              </strong>
              <ArrowLeft size={16} aria-hidden="true" />
            </button>
          ))}
        </section>
      )}
      {buildingMetrics.length > 0 && (
        <section
          aria-label="وضعیت ساختمان"
          className="order-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:order-6 lg:col-span-6 lg:p-5"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-bold">
              <Building2 size={22} />
              وضعیت ساختمان
            </h2>
            {canBuilding && (
              <button
                type="button"
                onClick={() => onNavigate("building")}
                className="min-h-12 px-2 text-sm! text-slate-600 hover:underline"
              >
                مشاهده <ArrowLeft size={14} className="inline" />
              </button>
            )}
          </div>
          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {buildingMetrics.map(({ title, value, Icon, tone }) => (
              <div key={title} className="min-w-0 rounded-xl border border-slate-200 p-3">
                <Icon className={tone} size={22} aria-hidden="true" />
                <dd className="mt-2 text-2xl font-extrabold tabular-nums">{value}</dd>
                <dt className="text-sm! leading-6! text-slate-600">{title}</dt>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}
