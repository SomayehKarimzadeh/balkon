"use client";

import { BadgeDollarSign } from "lucide-react";
import { amountText, countText, integerAmount, validCount } from "@/lib/dashboard-metrics";
import { displayDate } from "@/lib/display-date";
import { isAccessDenied, useDashboardReport } from "../reports/use-dashboard-report";
import { reportCardClasses, ReportFailure } from "../reports/report-feedback";

type DebtorUnit = {
  unit: { blockName?: string; number?: string | number };
  debtAmount: string;
  overdueAmount: string;
  unpaidDueCount: number;
};
type ChargeDebtReport = {
  items: DebtorUnit[];
  summary?: { debtorUnitsCount?: number };
  access?: { maxResults?: number | null; isLimited?: boolean };
  asOfDate?: string;
};

function unitLabel(debtor: DebtorUnit) {
  const block = debtor.unit.blockName ? `بلوک ${debtor.unit.blockName} · ` : "";
  return `${block}واحد ${debtor.unit.number ?? "—"}`;
}

function DebtorCards({ debtors }: { debtors: DebtorUnit[] }) {
  return (
    <ol className="grid list-none gap-3 p-0 lg:hidden">
      {debtors.map((debtor, index) => (
        <li
          key={index}
          className={`min-w-0 rounded-2xl border p-4 ${index === 0 ? "border-amber-200 bg-amber-50/40" : "border-slate-200 bg-white"}`}
        >
          <div className="mb-4 flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white font-bold">
              {(index + 1).toLocaleString("fa-IR")}
            </span>
            <h3 className="font-bold">{unitLabel(debtor)}</h3>
          </div>
          <dl className="space-y-3">
            <div>
              <dt className="text-base text-slate-600">مانده شارژ</dt>
              <dd className="mt-1 text-2xl font-extrabold tabular-nums [overflow-wrap:anywhere]">
                <bdi>{amountText(debtor.debtAmount)}</bdi>{" "}
                <span className="text-sm font-normal">ریال</span>
              </dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2 border-t border-slate-200/80 pt-3">
              <dt>از این مبلغ معوق</dt>
              <dd
                className={
                  integerAmount(debtor.overdueAmount) === BigInt(0)
                    ? "font-semibold"
                    : "font-semibold text-rose-800"
                }
              >
                <bdi>{amountText(debtor.overdueAmount)}</bdi> ریال
              </dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <dt>بدهی‌های باز</dt>
              <dd className="font-semibold">{countText(debtor.unpaidDueCount)} مورد</dd>
            </div>
          </dl>
        </li>
      ))}
    </ol>
  );
}

function DebtorTable({ debtors }: { debtors: DebtorUnit[] }) {
  return (
    <div className="hidden overflow-hidden rounded-xl border border-slate-200 lg:block">
      <table className="w-full table-fixed whitespace-normal text-start text-base">
        <caption className="sr-only">سه واحد با بیشترین مانده شارژ؛ مبالغ به ریال</caption>
        <colgroup>
          <col className="w-[6%]" />
          <col className="w-[22%]" />
          <col className="w-[30%]" />
          <col className="w-[28%]" />
          <col className="w-[14%]" />
        </colgroup>
        <thead className="bg-slate-50">
          <tr>
            {["رتبه", "بلوک و واحد", "مانده شارژ", "از این مبلغ معوق", "بدهی‌های باز"].map(
              (label) => (
                <th
                  key={label}
                  scope="col"
                  className="px-3 py-4 text-start text-sm font-semibold text-slate-600"
                >
                  {label}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {debtors.map((debtor, index) => (
            <tr key={index} className={index === 0 ? "bg-amber-50/50" : ""}>
              <td className="border-slate-100 px-3 py-5">{(index + 1).toLocaleString("fa-IR")}</td>
              <th
                scope="row"
                className="border-slate-100 px-3 py-5 text-start font-semibold [overflow-wrap:anywhere]"
              >
                {unitLabel(debtor)}
              </th>
              <td className="border-slate-100 px-3 py-5 font-bold tabular-nums [overflow-wrap:anywhere]">
                <bdi>{amountText(debtor.debtAmount)}</bdi>
              </td>
              <td className="border-slate-100 px-3 py-5 tabular-nums [overflow-wrap:anywhere]">
                <bdi>{amountText(debtor.overdueAmount)}</bdi>
              </td>
              <td className="border-slate-100 px-3 py-5">{countText(debtor.unpaidDueCount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TopChargeDebtors({
  contextCode,
  toDate,
}: {
  contextCode: string;
  toDate?: string;
}) {
  const report = useDashboardReport<ChargeDebtReport>(
    "debts",
    contextCode,
    toDate ? { toDate } : {},
  );
  if (isAccessDenied(report.error)) return null;

  const debtors = report.data?.items ?? [];
  const totalDebtors = report.data?.summary?.debtorUnitsCount;
  return (
    <section className={reportCardClasses} aria-label="بدهکاران واقعی شارژ">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-3 font-bold">
          <BadgeDollarSign size={23} aria-hidden="true" />
          بیشترین بدهی شارژ
        </h2>
        <span className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">
          مبالغ به ریال{report.data?.asOfDate ? ` · تا ${displayDate(report.data.asOfDate)}` : ""}
        </span>
      </div>
      <p className="mb-5 text-sm leading-7 text-slate-600">
        تا سه واحد با بیشترین مانده شارژ. مبلغ معوق، بخشی از همین بدهی است و به آن اضافه نمی‌شود.
      </p>
      {report.isPending ? (
        <p role="status">در حال دریافت بدهکاران…</p>
      ) : report.error ? (
        <ReportFailure retry={() => void report.refetch()} />
      ) : (
        report.data && (
          <>
            {debtors.length === 0 ? (
              <p className="rounded-xl bg-emerald-50 p-4 text-emerald-900">
                بدهی شارژ ثبت نشده است.
              </p>
            ) : (
              <>
                <DebtorCards debtors={debtors} />
                <DebtorTable debtors={debtors} />
              </>
            )}
            <footer className="mt-4 flex flex-wrap gap-3 text-sm leading-7 text-slate-600">
              {validCount(totalDebtors) && (
                <span>
                  نمایش {countText(debtors.length)} واحد از {countText(totalDebtors)} واحد بدهکار
                  شارژ
                </span>
              )}
              {report.data.access?.isLimited && (
                <span>
                  تعداد قابل نمایش مطابق سقف طرح
                  {validCount(report.data.access.maxResults)
                    ? ` (${countText(report.data.access.maxResults)} واحد)`
                    : ""}{" "}
                  محدود است.
                </span>
              )}
            </footer>
          </>
        )
      )}
    </section>
  );
}
