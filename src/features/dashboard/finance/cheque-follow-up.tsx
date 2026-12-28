"use client";
import { useState } from "react";
import { CalendarClock, ChevronDown, Landmark } from "lucide-react";
import { amountText, countText } from "@/lib/dashboard-metrics";
import { isAccessDenied, useDashboardReport } from "../reports/use-dashboard-report";
import { reportCardClasses, ReportFailure } from "../reports/report-feedback";
type ChequeReport = {
  checkedAt: string;
  ranges: {
    key: string;
    label: string;
    status: "ready" | "unknown" | "unavailable";
    count?: number;
    amount?: string;
    from?: string;
    to: string;
  }[];
};
export function ChequeFollowUp({
  contextCode,
  initiallyOpen = false,
}: {
  contextCode: string;
  initiallyOpen?: boolean;
}) {
  const [open, setOpen] = useState(initiallyOpen);
  const { data, error, isPending, refetch } = useDashboardReport<ChequeReport>(
    "cheques",
    contextCode,
    {},
    open,
  );
  const visible = data?.ranges.filter(
    (range) =>
      range.status !== "unavailable" && (range.status === "unknown" || (range.count ?? 0) > 0),
  );
  return (
    <section className={reportCardClasses} aria-label="پیگیری چک‌ها">
      <button
        type="button"
        className="flex min-h-12 w-full flex-wrap items-center justify-between gap-3 text-start"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="cheque-follow-up"
      >
        <span className="flex items-center gap-3 font-bold">
          <Landmark size={22} aria-hidden="true" />
          پیگیری چک‌های صادرشده
        </span>
        <span className="flex items-center gap-2 text-base">
          {open ? "بستن" : "مشاهده سررسیدها"}
          <ChevronDown size={20} className={open ? "rotate-180" : ""} aria-hidden="true" />
        </span>
      </button>
      {open && (
        <div id="cheque-follow-up" className="mt-4 space-y-4">
          {isPending ? (
            <p role="status">در حال بررسی سررسید چک‌ها…</p>
          ) : isAccessDenied(error) ? (
            <p>مشاهده چک‌ها برای این حساب فعال نیست.</p>
          ) : error ? (
            <ReportFailure retry={() => void refetch()} />
          ) : (
            data && (
              <>
                {data.ranges.every((r) => r.status === "unavailable") ? (
                  <p>دسترسی مشاهده چک‌ها فعال نیست.</p>
                ) : !visible?.length ? (
                  <p className="rounded-xl bg-emerald-50 p-4 text-emerald-900">
                    چک بازی در این بازه‌ها وجود ندارد.
                  </p>
                ) : (
                  <dl className="grid gap-3 md:grid-cols-3">
                    {visible!.map((range) => (
                      <div
                        key={range.key}
                        className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                      >
                        <dt className="mb-3 flex items-center gap-2 font-semibold">
                          <CalendarClock size={18} aria-hidden="true" />
                          {range.label}
                        </dt>
                        <dd>
                          {range.status === "unknown" ? (
                            <span className="text-amber-900">
                              نامشخص؛ دریافت همه صفحات کامل نشد.
                            </span>
                          ) : (
                            <>
                              <strong className="block text-xl">
                                <bdi>{amountText(range.amount)}</bdi> ریال
                              </strong>
                              <span className="mt-2 block text-sm text-muted">
                                {countText(range.count)} چک باز
                              </span>
                            </>
                          )}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
                <p className="text-sm leading-7 text-muted">
                  مبالغ، مانده چک‌های باز هستند؛ وصول جزئی لحاظ شده است. این ارقام دوباره از «مانده
                  پس از تعهد چک‌ها» کم نمی‌شوند.
                </p>
              </>
            )
          )}
        </div>
      )}
    </section>
  );
}
