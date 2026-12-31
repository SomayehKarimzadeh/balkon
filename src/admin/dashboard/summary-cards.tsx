import { Building2, CircleAlert, UsersRound, UserRoundCog } from "lucide-react";
import type { AdminDashboardData } from "./types";

export function AdminSummaryCards({ summary }: { summary: AdminDashboardData["summary"] }) {
  const metrics = [
    {
      label: "کل ساختمان‌ها",
      value: summary.totalBuildings,
      icon: Building2,
      tone: "bg-info-soft text-link",
    },
    {
      label: "ساختمان‌های نیازمند پیگیری",
      value: summary.buildingsNeedAttention,
      icon: CircleAlert,
      tone: "bg-warning-soft text-warning",
    },
    {
      label: "افراد ثبت‌شده",
      value: summary.totalPeople,
      icon: UsersRound,
      tone: "bg-violet-soft text-violet",
    },
    {
      label: "مدیران ساختمان",
      value: summary.totalBuildingManagers,
      icon: UserRoundCog,
      tone: "bg-success-soft text-success",
    },
  ].filter((metric) => metric.value !== null);
  if (!metrics.length)
    return (
      <p role="status" className="rounded-xl border border-line bg-surface p-4 text-sm text-muted">
        آمار کلی در دسترس نیست.
      </p>
    );
  return (
    <section aria-label="آمار کلی سامانه">
      <dl className="grid min-w-0 grid-cols-2 gap-3 xl:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon, tone }) => (
          <div
            key={label}
            className="flex min-w-0 flex-col justify-between gap-5 rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-5"
          >
            <dt className="flex min-w-0 items-start gap-2 text-sm leading-7 text-muted">
              <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${tone}`}>
                <Icon size={20} aria-hidden="true" />
              </span>
              <span>{label}</span>
            </dt>
            <dd className="text-3xl font-extrabold tabular-nums text-ink">
              <bdi>{value!.toLocaleString("fa-IR")}</bdi>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
