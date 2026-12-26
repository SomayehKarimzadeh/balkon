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
import styles from "./building-overview.module.css";
import { displayDate } from "@/lib/display-date";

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
  if (body?.success !== true || !Number.isSafeInteger(body.data?.building?.unitsCount))
    throw Error();
  if (body.data.openRequestsCount !== null && !Number.isSafeInteger(body.data.openRequestsCount))
    throw Error();
  return body.data;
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
    tone = "blue",
  ) {
    const n =
      percent && typeof value === "string" && /^\d+(\.\d+)?$/.test(value) ? Number(value) : value;
    const text =
      n === null
        ? "امکان‌پذیر نیست"
        : typeof n === "number" && Number.isFinite(n)
          ? n.toLocaleString("fa-IR") + (percent ? "٪" : "")
          : "—";
    return (
      <div key={label} className={compact ? styles.metric : styles.card} data-tone={tone}>
        <dt className={styles.label}>
          {!compact && (
            <span className={styles.icon}>
              <Icon size={19} strokeWidth={1.7} aria-hidden="true" />
            </span>
          )}
          {label}
        </dt>
        <dd className={typeof n === "number" ? styles.value : styles.unavailable}>{text}</dd>
      </div>
    );
  }
  function group(label: string, Icon: LucideIcon, tone: string, items: [string, unknown][]) {
    return (
      <div className={`${styles.card} ${styles.group}`} data-tone={tone}>
        <dt className={styles.groupTitle}>
          <span className={styles.icon}>
            <Icon size={19} strokeWidth={1.7} aria-hidden="true" />
          </span>
          {label}
        </dt>
        <dd>
          <dl className={styles.pair}>
            {items.map(([title, value]) => metric(title, value, false, true))}
          </dl>
        </dd>
      </div>
    );
  }
  return (
    <section aria-label="آمار ساختمان" className="space-y-3 text-brand">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold">آمار ساختمان</h2>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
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
      <dl className={styles.grid}>
        {metric("کل واحدها", building.unitsCount)}
        {metric("نرخ اشغال", building.occupancyRatePercent, true, false, ChartPie, "green")}
        {metric(
          "تعداد افراد ساختمان",
          building.peopleCountWithoutFamily,
          false,
          false,
          Users,
          "violet",
        )}
        {metric("درخواست‌های باز", openRequestsCount, false, false, ClipboardList, "amber")}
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
      </dl>
      <p className={styles.note}>
        <Info size={14} aria-hidden="true" />
        <span>
          افرادی که هم مالک و هم مستأجرند، در جمع افراد یکتا یک‌بار شمرده می‌شوند. اعضای خانواده
          جداگانه ثبت می‌شوند.
        </span>
      </p>
    </section>
  );
}
