"use client";

import { useState } from "react";
import { CalendarClock, ClipboardList, Clock3 } from "lucide-react";
import { countText, openDays, validCount } from "@/lib/dashboard-metrics";
import { displayDate } from "@/lib/display-date";
import { isAccessDenied, useDashboardReport } from "../reports/use-dashboard-report";
import { reportActionClasses, reportCardClasses, ReportFailure } from "../reports/report-feedback";

type RequestOverview = { openTicketCount: number | null; checkedAt?: string };
type OpenRequest = {
  id: string;
  title: string;
  category?: { name?: string } | null;
  priority?: string | null;
  status: string;
  createdAt: string;
};
type OpenRequestReport = { items: OpenRequest[]; totalCount: number; checkedAt?: string };

function registrationDate(createdAt: string) {
  return Number.isFinite(Date.parse(createdAt)) ? displayDate(createdAt) : "تاریخ ثبت مشخص نیست";
}

function ageLabel(request: OpenRequest, checkedAt?: string) {
  const days = checkedAt ? openDays(request.createdAt, checkedAt) : null;
  return days === null ? "مدت باز بودن نامشخص است" : `${countText(days)} روز از ثبت`;
}

function RequestStatus({ request }: { request: OpenRequest }) {
  return (
    <span className="inline-flex rounded-lg bg-blue-50 px-3 py-1 text-sm font-medium text-blue-900">
      {request.status === "new" ? "جدید" : "در حال رسیدگی"}
    </span>
  );
}

function RequestPriority({ request }: { request: OpenRequest }) {
  if (request.priority !== "high" && request.priority !== "normal") return null;
  const isHighPriority = request.priority === "high";
  return (
    <span
      className={`inline-flex rounded-lg px-3 py-1 text-sm font-medium ${isHighPriority ? "bg-rose-50 text-rose-900" : "bg-slate-100 text-slate-700"}`}
    >
      {isHighPriority ? "اولویت بالا" : "اولویت عادی"}
    </span>
  );
}

function RequestCards({ requests, checkedAt }: { requests: OpenRequest[]; checkedAt?: string }) {
  return (
    <ul className="grid list-none gap-3 p-0 lg:hidden">
      {requests.map((request) => (
        <li key={request.id} className="min-w-0 rounded-2xl border border-slate-200 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <RequestStatus request={request} />
            <RequestPriority request={request} />
          </div>
          <h3 className="text-base font-bold leading-8 [overflow-wrap:anywhere]">
            {request.title}
          </h3>
          {request.category?.name && (
            <p className="mt-1 text-sm text-slate-600">دسته‌بندی: {request.category.name}</p>
          )}
          <dl className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <dt className="flex items-center gap-2 text-slate-600">
                <CalendarClock size={17} aria-hidden="true" />
                تاریخ ثبت
              </dt>
              <dd>
                <time dateTime={request.createdAt}>{registrationDate(request.createdAt)}</time>
              </dd>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <dt className="flex items-center gap-2 text-slate-600">
                <Clock3 size={17} aria-hidden="true" />
                مدت باز بودن
              </dt>
              <dd className="font-semibold">{ageLabel(request, checkedAt)}</dd>
            </div>
          </dl>
        </li>
      ))}
    </ul>
  );
}

function RequestTable({ requests, checkedAt }: { requests: OpenRequest[]; checkedAt?: string }) {
  return (
    <div className="hidden overflow-hidden rounded-xl border border-slate-200 lg:block">
      <table className="w-full table-fixed whitespace-normal text-start text-base">
        <caption className="sr-only">
          درخواست‌های باز؛ جدیدترین درخواست‌ها در ابتدای فهرست هستند
        </caption>
        <colgroup>
          <col className="w-[29%]" />
          <col className="w-[14%]" />
          <col className="w-[13%]" />
          <col className="w-[14%]" />
          <col className="w-[17%]" />
          <col className="w-[13%]" />
        </colgroup>
        <thead className="bg-slate-50">
          <tr>
            {["عنوان", "دسته‌بندی", "اولویت", "وضعیت", "تاریخ ثبت", "مدت باز بودن"].map((label) => (
              <th
                key={label}
                scope="col"
                className="px-3 py-4 text-start text-sm font-semibold text-slate-600"
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {requests.map((request) => (
            <tr key={request.id}>
              <th
                scope="row"
                className="border-slate-100 px-3 py-5 text-start font-semibold leading-8 [overflow-wrap:anywhere]"
              >
                {request.title}
              </th>
              <td className="border-slate-100 px-3 py-5 [overflow-wrap:anywhere]">
                {request.category?.name ?? "—"}
              </td>
              <td className="border-slate-100 px-3 py-5">
                <RequestPriority request={request} />
              </td>
              <td className="border-slate-100 px-3 py-5">
                <RequestStatus request={request} />
              </td>
              <td className="border-slate-100 px-3 py-5">
                <time dateTime={request.createdAt}>{registrationDate(request.createdAt)}</time>
              </td>
              <td className="border-slate-100 px-3 py-5">{ageLabel(request, checkedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function OpenRequests({
  contextCode,
  enabled,
  compact = false,
}: {
  contextCode: string;
  enabled: boolean;
  compact?: boolean;
}) {
  const [onlyHighPriority, setOnlyHighPriority] = useState(false);
  const overview = useDashboardReport<RequestOverview>("overview", contextCode, {}, enabled);
  const requestCount = overview.data?.openTicketCount;
  const canLoadRequests = enabled && validCount(requestCount) && requestCount > 0;
  const allRequests = useDashboardReport<OpenRequestReport>(
    "requests",
    contextCode,
    {},
    canLoadRequests,
  );
  const highPriorityRequests = useDashboardReport<OpenRequestReport>(
    "requests",
    contextCode,
    { priority: "high" },
    canLoadRequests && onlyHighPriority,
  );

  if (
    !enabled ||
    isAccessDenied(overview.error) ||
    requestCount === null ||
    isAccessDenied(allRequests.error)
  )
    return null;
  const visibleReport = onlyHighPriority ? highPriorityRequests : allRequests;
  const matchingRequests = visibleReport.data?.items ?? [];
  const visibleRequests = compact ? matchingRequests.slice(0, 3) : matchingRequests;
  const oldestRequest = allRequests.data?.items.at(-1);
  const checkedAt = allRequests.data?.checkedAt ?? overview.data?.checkedAt;
  const oldestRequestAge =
    oldestRequest && checkedAt ? openDays(oldestRequest.createdAt, checkedAt) : null;

  return (
    <section className={reportCardClasses} aria-label="درخواست‌های باز واقعی">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex flex-wrap items-center gap-3 font-bold">
          <ClipboardList size={23} aria-hidden="true" />
          درخواست‌های باز
          {validCount(requestCount) && (
            <span className="rounded-lg bg-blue-50 px-3 py-1 text-base font-medium">
              {visibleReport.data
                ? `${countText(matchingRequests.length)} از ${countText(requestCount)}`
                : countText(requestCount)}
            </span>
          )}
        </h2>
        {canLoadRequests && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="فیلتر درخواست‌ها">
            <button
              type="button"
              className={`${reportActionClasses} aria-pressed:bg-brand aria-pressed:text-white`}
              aria-pressed={!onlyHighPriority}
              onClick={() => setOnlyHighPriority(false)}
            >
              همه
            </button>
            <button
              type="button"
              className={`${reportActionClasses} aria-pressed:bg-brand aria-pressed:text-white`}
              aria-pressed={onlyHighPriority}
              onClick={() => setOnlyHighPriority(true)}
            >
              فقط اولویت بالا
            </button>
          </div>
        )}
      </div>
      {overview.isPending ? (
        <p role="status">در حال دریافت درخواست‌ها…</p>
      ) : overview.error ? (
        <ReportFailure retry={() => void overview.refetch()} />
      ) : requestCount === 0 ? (
        <p className="rounded-xl bg-emerald-50 p-4 text-emerald-900">درخواست بازی وجود ندارد.</p>
      ) : visibleReport.isPending ? (
        <p role="status">در حال دریافت فهرست درخواست‌ها…</p>
      ) : visibleReport.error ? (
        <ReportFailure retry={() => void visibleReport.refetch()} />
      ) : (
        <>
          {oldestRequest && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
              <span>قدیمی‌ترین درخواست باز: {registrationDate(oldestRequest.createdAt)}</span>
              {oldestRequestAge !== null && (
                <strong className="text-brand">{countText(oldestRequestAge)} روز از ثبت</strong>
              )}
            </div>
          )}
          {visibleRequests.length === 0 ? (
            <p className="py-4 text-slate-600">درخواستی با این فیلتر وجود ندارد.</p>
          ) : (
            <>
              <RequestCards requests={visibleRequests} checkedAt={checkedAt} />
              <RequestTable requests={visibleRequests} checkedAt={checkedAt} />
            </>
          )}
          <p className="mt-4 text-sm leading-7 text-slate-600">
            جدیدترین درخواست‌ها ابتدا نمایش داده می‌شوند. مدت باز بودن از روز ثبت درخواست محاسبه
            می‌شود.
          </p>
          {compact && matchingRequests.length > 3 && (
            <p className="mt-2 text-sm text-slate-600">
              فهرست کامل در بخش درخواست‌ها در دسترس است.
            </p>
          )}
        </>
      )}
    </section>
  );
}
