"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  BadgeDollarSign,
  CircleHelp,
  House,
  Landmark,
  ReceiptText,
  RefreshCw,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { type ReactNode } from "react";
import { certainVacant, countText } from "@/lib/dashboard-metrics";
import { displayDate } from "@/lib/display-date";
import { loadFinanceSummary } from "./finance-summary";
import { ChequeFollowUp, TopChargeDebtors, useDashboardReport } from "./live-reports";
import { DashboardSnapshot } from "./dashboard-snapshot";
import type { PanelAccess } from "./panel-access";
import type { Destination } from "./manager-overview";

type Overview = {
  building: Record<string, unknown> | null;
  openTicketCount?: number | null;
  asOfDate?: string;
  checkedAt?: string;
};
type Detail = { label: string; value: string | null; unit?: string; warning?: boolean };
type Tone = "blue" | "green" | "red" | "violet";
const icons: Record<Tone, string> = {
  blue: "bg-blue-50 text-blue-800",
  green: "bg-emerald-50 text-emerald-800",
  red: "bg-rose-50 text-rose-800",
  violet: "bg-violet-50 text-violet-800",
};
const values: Record<Tone, string> = {
  blue: "text-brand",
  green: "text-emerald-800",
  red: "text-rose-800",
  violet: "text-violet-800",
};
const amountUnit = "ریال";

function SummaryCard({
  title,
  label,
  value,
  unit,
  rows,
  Icon,
  tone = "blue",
  dark = false,
  note,
  children,
  regionLabel,
  footer,
}: {
  title: string;
  label: string;
  value: string | null;
  unit?: string;
  rows: Detail[];
  Icon: LucideIcon;
  tone?: Tone;
  dark?: boolean;
  note?: string;
  children?: ReactNode;
  regionLabel?: string;
  footer?: ReactNode;
}) {
  const details = rows.filter((row) => row.value !== null);
  if (value === null && !details.length) return null;
  return (
    <section
      aria-label={regionLabel ?? title}
      className={`flex min-w-0 flex-col overflow-hidden rounded-2xl border p-4 sm:p-[18px] ${dark ? "border-[#123b63] bg-linear-to-bl from-[#0c2944] to-[#1d4b6a] text-white shadow-[0_8px_24px_#102f4c12]" : "border-slate-200 bg-white text-brand shadow-[0_3px_14px_#102f4c04]"}`}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-base! font-bold leading-7!">{title}</h2>
        <span
          className={`grid size-9 shrink-0 place-items-center rounded-xl ${dark ? "bg-white/10 text-amber-200" : icons[tone]}`}
        >
          <Icon size={20} strokeWidth={1.7} aria-hidden="true" />
        </span>
      </div>
      <dl className="flex flex-1 flex-col">
        {value !== null && (
          <div className="mb-3">
            <dt className={`mb-1 text-base leading-7 ${dark ? "text-blue-100" : "text-slate-600"}`}>
              {label}
            </dt>
            <dd
              className={`flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1 text-[clamp(1.5rem,2vw,1.875rem)] font-extrabold leading-normal tabular-nums ${dark ? "text-white" : values[tone]}`}
            >
              <bdi className="min-w-0 [overflow-wrap:anywhere]">{value}</bdi>
              {unit && (
                <span
                  className={`text-sm font-medium ${dark ? "text-blue-100" : "text-slate-600"}`}
                >
                  {unit}
                </span>
              )}
            </dd>
          </div>
        )}
        {details.length > 0 && (
          <div
            className={`mt-auto divide-y ${dark ? "divide-white/10 border-t border-white/15" : "divide-slate-100 border-t border-slate-100"}`}
          >
            {details.map((row) => (
              <div
                key={row.label}
                className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-1.5 last:pb-0"
              >
                <dt className={`text-sm leading-7 ${dark ? "text-blue-100" : "text-slate-600"}`}>
                  {row.label}
                </dt>
                <dd
                  className={`min-w-0 text-base font-semibold tabular-nums ${row.warning && !dark ? "text-rose-800" : ""}`}
                >
                  <bdi className="[overflow-wrap:anywhere]">{row.value}</bdi>
                  {row.unit && (
                    <span
                      className={`ms-1 text-sm font-normal ${dark ? "text-blue-100" : "text-slate-600"}`}
                    >
                      {row.unit}
                    </span>
                  )}
                </dd>
              </div>
            ))}
          </div>
        )}
      </dl>
      {children}
      {note && (
        <p
          className={`mt-3 flex items-start gap-2 text-sm leading-6 ${dark ? "text-blue-100" : "text-slate-600"}`}
        >
          <CircleHelp size={16} className="mt-1 shrink-0" aria-hidden="true" />
          <span>{note}</span>
        </p>
      )}
      {footer}
    </section>
  );
}

function SourceError({ label, retry }: { label: string; retry: () => void }) {
  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950"
    >
      <p>{label} دریافت نشد؛ سایر اطلاعات در دسترس نمایش داده می‌شوند.</p>
      <button
        type="button"
        className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-amber-300 bg-white px-4 font-semibold"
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
  const overview = useDashboardReport<Overview>("overview", contextCode);
  const report = finance.data;
  const financial = report?.dashboard;
  const building = overview.data?.building;
  const occupied = building && countText(building.occupiedUnitsCount),
    totalUnits = building && countText(building.unitsCount);
  const peopleWithFamily = building && countText(building.peopleCountWithFamily),
    peopleWithoutFamily = building && countText(building.peopleCountWithoutFamily);
  const rawPercent = building?.occupancyRatePercent;
  const percent =
    typeof rawPercent === "number"
      ? rawPercent
      : typeof rawPercent === "string" && /^\d+(\.\d+)?$/.test(rawPercent)
        ? Number(rawPercent)
        : null;
  const occupancy =
    percent !== null && Number.isFinite(percent) && percent >= 0 && percent <= 100 ? percent : null;
  const after = report?.balanceAfterCommitments ?? null,
    balance = report?.totalBalance ?? null;
  const overdue = financial?.debt.overdue ?? null,
    debt = financial?.debt.total ?? null;
  const collected = financial?.charges.collected ?? null,
    issued = financial?.charges.issued ?? null;
  const net = financial?.flow.net ?? null;
  const flowTone: Tone =
    financial?.flow.sign === -1 ? "red" : financial?.flow.sign === 1 ? "green" : "blue";
  const waiting = overview.isPending || (financeEnabled && finance.isPending);
  return (
    <section aria-label="خلاصه خانه مدیر" className="min-w-0 space-y-4">
      {finance.error && <SourceError label="گزارش مالی" retry={() => void finance.refetch()} />}
      {overview.error && <SourceError label="آمار ساختمان" retry={() => void overview.refetch()} />}
      <DashboardSnapshot
        report={!finance.error ? report : undefined}
        building={!overview.error ? building : undefined}
        openTickets={overview.data?.openTicketCount}
        contextCode={contextCode}
        canViewCheques={canViewCheques}
        canIncome={access.income}
        canExpense={access.expense}
        canCharge={access.charge}
        canTickets={access.ticketList}
        canBuilding={access.building}
        canReports={access.reports}
        onNavigate={onNavigate}
      />
      {waiting && !report && !building ? (
        <div role="status">
          <p className="mb-3 text-slate-600">در حال دریافت خلاصه ساختمان…</p>
          <div
            aria-hidden="true"
            className="grid animate-pulse gap-4 md:grid-cols-2 xl:grid-cols-3"
          >
            {[1, 2, 3, 4, 5, 6].map((index) => (
              <div key={index} className="h-60 rounded-2xl border border-slate-200 bg-slate-100" />
            ))}
          </div>
        </div>
      ) : (
        <details className="group rounded-2xl border border-slate-200 bg-white p-4">
          <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-3 font-semibold text-brand">
            آمار و جزئیات بیشتر ساختمان{" "}
            <span aria-hidden="true" className="transition-transform group-open:rotate-180">
              ⌄
            </span>
          </summary>
          <div className="grid min-w-0 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {report && !finance.error && (
              <>
                <SummaryCard
                  title="موجودی ساختمان"
                  regionLabel="جزئیات مانده و تعهدات"
                  Icon={Landmark}
                  dark
                  label={after !== null ? "مانده پس از تعهد چک‌ها" : "کل موجودی بانک و صندوق"}
                  value={after ?? balance}
                  unit={amountUnit}
                  rows={[
                    {
                      label: "موجودی پیش از تعهدات",
                      value: after !== null ? balance : null,
                      unit: amountUnit,
                    },
                    {
                      label: "رزروشده برای چک‌ها",
                      value: report.reservedCheques,
                      unit: amountUnit,
                    },
                  ]}
                  note={
                    after !== null
                      ? "تعهد چک‌ها قبلاً لحاظ شده؛ این مانده سقف پرداخت امروز نیست."
                      : undefined
                  }
                  footer={
                    <button
                      type="button"
                      className="mt-3 flex min-h-12 items-center justify-between gap-3 rounded-xl border border-white/20 bg-white/10 px-4 text-base font-semibold hover:bg-white/15"
                      onClick={onFinance}
                    >
                      مشاهده امور مالی
                      <ArrowLeft size={18} aria-hidden="true" />
                    </button>
                  }
                />
                <SummaryCard
                  title="مطالبات از واحدها"
                  Icon={BadgeDollarSign}
                  tone="red"
                  label={overdue !== null ? "بدهی سررسیدگذشته" : "کل بدهی واحدها"}
                  value={overdue ?? debt}
                  unit={amountUnit}
                  rows={[
                    {
                      label: "واحدهای دارای معوقه",
                      value: financial?.debt.overdueUnits ?? null,
                      unit: "واحد",
                      warning: true,
                    },
                    {
                      label: "کل بدهی واحدها",
                      value: overdue !== null ? debt : null,
                      unit: amountUnit,
                    },
                    {
                      label: "واحدهای بدهکار",
                      value: financial?.debt.debtorUnits ?? null,
                      unit: "واحد",
                    },
                  ]}
                  note="مبلغ معوق، بخشی از کل بدهی است و به آن اضافه نمی‌شود."
                />
                <SummaryCard
                  title="شارژهای دوره"
                  Icon={ReceiptText}
                  tone="green"
                  label={collected !== null ? "شارژ وصول‌شده در دوره" : "مبلغ شارژ صادرشده"}
                  value={collected ?? issued}
                  unit={amountUnit}
                  rows={[
                    {
                      label: "شارژ صادرشده",
                      value: collected !== null ? issued : null,
                      unit: amountUnit,
                    },
                    {
                      label: "صورتحساب‌های تسویه‌شده",
                      value: financial?.charges.fullyPaid ?? null,
                    },
                    { label: "کل صورتحساب‌های صادرشده", value: financial?.charges.count ?? null },
                  ]}
                />
              </>
            )}
            {building && !overview.error && (
              <>
                <SummaryCard
                  title="وضعیت واحدها"
                  regionLabel="آمار ساختمان"
                  Icon={House}
                  label={
                    occupied != null && totalUnits != null
                      ? "دارای سکنه از کل واحدها"
                      : occupied != null
                        ? "واحدهای دارای سکنه"
                        : "کل واحدها"
                  }
                  value={
                    occupied != null && totalUnits != null
                      ? `${occupied} از ${totalUnits}`
                      : (occupied ?? totalUnits ?? null)
                  }
                  unit="واحد"
                  rows={[
                    {
                      label: "درصد اشغال",
                      value: occupancy !== null ? occupancy.toLocaleString("fa-IR") + "٪" : null,
                    },
                    {
                      label: "واحدهای خالی قطعی",
                      value: countText(certainVacant(building)),
                      unit: "واحد",
                    },
                    {
                      label: "نیازمند بررسی",
                      value: countText(building.needsReviewUnitsCount),
                      unit: "واحد",
                      warning: true,
                    },
                    {
                      label: "وضعیت نامشخص",
                      value: countText(building.unknownOccupancyUnitsCount),
                      unit: "واحد",
                    },
                  ]}
                  footer={
                    overview.data?.asOfDate ? (
                      <p className="mt-4 text-sm text-slate-600">
                        آمار تا{" "}
                        <time dateTime={overview.data.asOfDate}>
                          {displayDate(overview.data.asOfDate)}
                        </time>
                      </p>
                    ) : undefined
                  }
                >
                  {occupancy !== null && (
                    <progress
                      value={occupancy}
                      max={100}
                      aria-label="درصد اشغال واحدها"
                      className="mt-4 h-2 w-full overflow-hidden rounded-full bg-blue-50 accent-blue-700 [&::-webkit-progress-bar]:bg-blue-50 [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-blue-700 [&::-moz-progress-bar]:bg-blue-700"
                    />
                  )}
                </SummaryCard>
                <SummaryCard
                  title="افراد ساختمان"
                  Icon={UsersRound}
                  tone="violet"
                  label={
                    peopleWithFamily != null
                      ? "افراد با احتساب خانواده"
                      : "افراد بدون احتساب خانواده"
                  }
                  value={peopleWithFamily ?? peopleWithoutFamily ?? null}
                  unit="نفر"
                  rows={[
                    {
                      label: "افراد بدون احتساب خانواده",
                      value: peopleWithFamily != null ? (peopleWithoutFamily ?? null) : null,
                      unit: "نفر",
                    },
                    { label: "مالکان", value: countText(building.ownersCount), unit: "نفر" },
                    { label: "مستأجران", value: countText(building.tenantsCount), unit: "نفر" },
                    {
                      label: "اعضای خانواده",
                      value: countText(building.familyMembersCount),
                      unit: "نفر",
                    },
                  ]}
                  note="افرادی که هم مالک و هم مستأجرند، در جمع افراد فقط یک بار شمرده می‌شوند."
                />
              </>
            )}
            {financial && !finance.error && (
              <SummaryCard
                title="گردش پول در دوره"
                Icon={financial.flow.sign === -1 ? ArrowUpRight : ArrowDownLeft}
                tone={flowTone}
                label={
                  net !== null
                    ? "خالص گردش پول"
                    : financial.flow.incoming !== null
                      ? "ورودی حساب‌ها"
                      : "خروجی حساب‌ها"
                }
                value={net ?? financial.flow.incoming ?? financial.flow.outgoing}
                unit={amountUnit}
                rows={[
                  {
                    label: "ورودی حساب‌ها",
                    value: net !== null ? financial.flow.incoming : null,
                    unit: amountUnit,
                  },
                  {
                    label: "خروجی حساب‌ها",
                    value: net !== null ? financial.flow.outgoing : null,
                    unit: amountUnit,
                  },
                ]}
                note="ورودی منهای خروجی؛ سود ساختمان نیست. بدون انتقال داخلی و افتتاحیه."
              />
            )}
          </div>
        </details>
      )}
      {canViewCheques && <ChequeFollowUp contextCode={contextCode} />}
      {financeEnabled && report && !finance.error && (
        <details className="rounded-2xl border border-slate-200 bg-white p-4">
          <summary className="min-h-12 cursor-pointer font-semibold">جزئیات بدهکاران شارژ</summary>
          <TopChargeDebtors contextCode={contextCode} toDate={report.toDate} />
        </details>
      )}
    </section>
  );
}
