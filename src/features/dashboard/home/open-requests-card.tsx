"use client";

import { ArrowLeft, ClipboardList, Clock3, RefreshCw } from "lucide-react";
import { countText, openDays, validCount } from "@/lib/dashboard-metrics";
import { displayDate } from "@/lib/display-date";
import { isAccessDenied, useDashboardReport } from "../reports/use-dashboard-report";
import { DashboardCard } from "./dashboard-card";

type RequestReport = { items: { id: string; createdAt: string }[]; checkedAt?: string };

export function OpenRequestsCard({
  contextCode,
  count,
  checkedAt,
  enabled,
  onRequests,
}: {
  contextCode: string;
  count?: number | null;
  checkedAt?: string;
  enabled: boolean;
  onRequests: () => void;
}) {
  const requests = useDashboardReport<RequestReport>(
    "requests",
    contextCode,
    {},
    enabled && validCount(count) && count > 0,
  );
  if (!enabled || !validCount(count) || isAccessDenied(requests.error)) return null;
  const oldest = requests.data?.items.at(-1);
  const referenceDate = requests.data?.checkedAt ?? checkedAt;
  const age = oldest && referenceDate ? openDays(oldest.createdAt, referenceDate) : null;
  return (
    <DashboardCard
      title="درخواست‌های باز"
      label="جدید یا در حال رسیدگی"
      value={countText(count)}
      unit="درخواست"
      Icon={ClipboardList}
      footer={
        <button
          type="button"
          onClick={onRequests}
          className="flex min-h-12 w-full items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 text-sm! font-semibold text-brand hover:bg-slate-50"
        >
          مشاهده درخواست‌ها
          <ArrowLeft size={17} aria-hidden="true" />
        </button>
      }
    >
      {count === 0 ? (
        <p className="rounded-xl bg-[#edf7f2] p-3 text-sm leading-7 text-[#276653]">
          درخواست بازی وجود ندارد.
        </p>
      ) : (
        <div className="rounded-xl border border-[#f0dfbf] bg-[#fff8ed] p-3 text-[#7d5723]">
          <h3 className="mb-2 flex items-center gap-2 text-sm! font-bold">
            <Clock3 size={17} aria-hidden="true" />
            قدیمی‌ترین درخواست باز
          </h3>
          {requests.isPending ? (
            <p role="status" className="text-sm leading-7">
              در حال دریافت…
            </p>
          ) : requests.error ? (
            <div role="status">
              <p className="text-sm leading-7">جزئیات درخواست‌ها دریافت نشد.</p>
              <button
                type="button"
                onClick={() => void requests.refetch()}
                className="flex min-h-12 items-center gap-2 px-2 text-sm! font-semibold"
              >
                <RefreshCw size={15} aria-hidden="true" />
                تلاش دوباره
              </button>
            </div>
          ) : oldest ? (
            <dl className="space-y-2 text-sm">
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-sm!">تاریخ ثبت</dt>
                <dd>
                  <time dateTime={oldest.createdAt}>{displayDate(oldest.createdAt)}</time>
                </dd>
              </div>
              {age !== null && (
                <div className="flex flex-wrap justify-between gap-2">
                  <dt className="text-sm!">مدت باز بودن</dt>
                  <dd className="font-bold">{countText(age)} روز</dd>
                </div>
              )}
            </dl>
          ) : (
            <p className="text-sm leading-7">قدیمی‌ترین درخواست مشخص نیست.</p>
          )}
        </div>
      )}
    </DashboardCard>
  );
}
