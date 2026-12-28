import "server-only";
import { cookies } from "next/headers";
import { API_ENDPOINTS, getApiUrl } from "@/config/api";
import {
  Building2,
  ChartPie,
  ClipboardList,
  House,
  Info,
  KeyRound,
  Users,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { displayDate } from "@/lib/display-date";
import { certainVacant, validCount } from "@/lib/dashboard-metrics";
const metricTones = {
  blue: "bg-blue-50 text-blue-700 ring-blue-100",
  green: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  violet: "bg-violet-50 text-violet-700 ring-violet-100",
  amber: "bg-amber-50 text-amber-700 ring-amber-100",
};
type MetricTone = keyof typeof metricTones;
async function loadOverview(): Promise<{
  building: Record<string, unknown>;
  openRequestsCount: number | null;
  asOfDate?: string;
  checkedAt?: string;
} | null> {
  const token = (await cookies()).get("balkon_token")?.value;
  if (!token) return null;
  const response = await fetch(getApiUrl(API_ENDPOINTS.dashboardOverview), {
    method: "GET",
    headers: { Accept: "application/json", Authorization: "Bearer " + token },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(10000),
  });
  if (response.status === 403 || response.status === 401) return null;
  if (!response.ok) throw Error();
  const body = await response.json();
  if (body?.success !== true) throw Error();
  if (body.data?.building == null) return null;
  if (typeof body.data.building !== "object" || Array.isArray(body.data.building)) throw Error();
  const openCount = Object.hasOwn(body.data, "openTicketCount")
    ? body.data.openTicketCount
    : body.data.openRequestsCount;
  if (openCount != null && !validCount(openCount)) throw Error();
  return { ...body.data, openRequestsCount: openCount ?? null };
}
export async function BuildingOverview() {
  const data = await loadOverview().catch(() => undefined);
  if (data === null) return null;
  if (!data)
    return (
      <p role="status" className="text-xs text-muted">
        آمار ساختمان دریافت نشد. صفحه را دوباره بارگذاری کنید.
      </p>
    );
  const { building, openRequestsCount } = data;
  function metric(
    label: string,
    value: unknown,
    percent = false,
    compact = false,
    Icon: LucideIcon = Building2,
    tone: MetricTone = "blue",
  ) {
    const n =
      percent && typeof value === "string" && /^\d+(\.\d+)?$/.test(value) ? Number(value) : value;
    if (n == null || typeof n !== "number" || !Number.isFinite(n)) return null;
    const text = n.toLocaleString("fa-IR") + (percent ? "٪" : "");
    return (
      <div
        key={label}
        className={
          compact
            ? "flex min-w-0 flex-col gap-2"
            : "flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_2px_8px_#142c4405] sm:p-5"
        }
        data-tone={tone}
      >
        <dt className="flex min-w-0 items-center gap-2 text-sm! leading-6! text-slate-600">
          {!compact && (
            <span
              className={`grid size-9 shrink-0 place-items-center rounded-xl ring-1 ring-inset ${metricTones[tone]}`}
            >
              <Icon size={19} strokeWidth={1.7} aria-hidden="true" />
            </span>
          )}
          {label}
        </dt>
        <dd className="m-0 text-3xl font-extrabold leading-tight tabular-nums text-[#16334e]">
          <bdi>{text}</bdi>
        </dd>
      </div>
    );
  }
  function group(label: string, Icon: LucideIcon, tone: MetricTone, items: [string, unknown][]) {
    const available = items.filter(
      ([, value]) => typeof value === "number" && Number.isFinite(value),
    );
    if (!available.length) return null;
    return (
      <div
        className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_2px_8px_#142c4405] sm:p-5"
        data-tone={tone}
      >
        <dt className="flex items-center gap-2 text-base font-semibold text-[#16334e]">
          <span
            className={`grid size-9 shrink-0 place-items-center rounded-xl ring-1 ring-inset ${metricTones[tone]}`}
          >
            <Icon size={19} strokeWidth={1.7} aria-hidden="true" />
          </span>
          {label}
        </dt>
        <dd className="mt-4 border-t border-slate-100 pt-4">
          <dl className="grid grid-cols-2 gap-3 [&_>_div_>_dt]:flex-1 [&_>_div_+_div]:border-s [&_>_div_+_div]:border-slate-100 [&_>_div_+_div]:ps-4">
            {available.map(([title, value]) => metric(title, value, false, true))}
          </dl>
        </dd>
      </div>
    );
  }
  return (
    <section aria-label="آمار ساختمان" dir="rtl" className="space-y-4 text-right text-brand">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-bold">آمار ساختمان</h2>
          <p className="mt-1 text-sm text-slate-500">نمای کلی واحدها، ساکنان و وضعیت سکونت</p>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-500">
          {data.asOfDate && (
            <span>
              تا تاریخ <time dateTime={data.asOfDate}>{displayDate(data.asOfDate)}</time>
            </span>
          )}
          {data.checkedAt && Number.isFinite(Date.parse(data.checkedAt)) && (
            <span>
              آخرین بررسی:{" "}
              <time dateTime={data.checkedAt}>
                {new Date(data.checkedAt).toLocaleString("fa-IR", {
                  timeZone: "Asia/Tehran",
                  dateStyle: "short",
                  timeStyle: "short",
                })}
              </time>
            </span>
          )}
        </div>
      </div>
      <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,140px),1fr))] gap-3">
        {metric("کل واحدها", building.unitsCount)}
        {metric("نرخ اشغال", building.occupancyRatePercent, true, false, ChartPie, "green")}
        {metric(
          "افراد بدون احتساب خانواده",
          building.peopleCountWithoutFamily,
          false,
          false,
          Users,
          "violet",
        )}
        {metric("درخواست‌های باز", openRequestsCount, false, false, ClipboardList, "amber")}
      </dl>
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {group("مالکان و مستأجران", KeyRound, "blue", [
          ["مالکان", building.ownersCount],
          ["مستأجران", building.tenantsCount],
        ])}
        {group("آمار خانواده", UsersRound, "violet", [
          ["اعضای خانواده", building.familyMembersCount],
          ["افراد با احتساب خانواده", building.peopleCountWithFamily],
        ])}
        {group("وضعیت سکونت", House, "green", [
          ["واحدهای دارای سکونت", building.occupiedUnitsCount],
          ["وضعیت نامشخص", building.unknownOccupancyUnitsCount],
        ])}
        {group("بررسی وضعیت واحدها", Building2, "amber", [
          ["واحدهای خالی قطعی", certainVacant(building)],
          ["نیازمند بررسی", building.needsReviewUnitsCount],
        ])}
      </dl>
      <p className="flex items-start gap-2 rounded-xl bg-slate-200/40 px-3 py-3 text-sm text-slate-600 [&_svg]:mt-1 [&_svg]:shrink-0">
        <Info size={14} aria-hidden="true" />
        <span>
          افرادی که هم مالک و هم مستأجرند، در جمع افراد یکتا یک‌بار شمرده می‌شوند. اعضای خانواده
          جداگانه ثبت می‌شوند.
        </span>
      </p>
    </section>
  );
}
