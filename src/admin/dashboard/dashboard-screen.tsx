"use client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { adminRoutes } from "../routes";
import { Building2, ClipboardList, Clock3, RefreshCw, UserRoundX } from "lucide-react";
import { userErrorMessage } from "@/lib/user-error-message";
import { getAdminDashboard } from "../services/dashboard";
import { AdminSummaryCards } from "./summary-cards";
import { AdminBuildingList } from "./building-list";

export function AdminDashboardScreen() {
  const query = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: getAdminDashboard,
    retry: false,
    staleTime: 30000,
    gcTime: 0,
  });
  if (query.isPending)
    return (
      <section role="status" aria-label="دریافت داشبورد ادمین" className="grid gap-4">
        <p className="text-base text-muted">در حال دریافت اطلاعات داشبورد…</p>
        <div aria-hidden="true" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {[0, 1, 2, 3].map((key) => (
            <div
              key={key}
              className="h-36 animate-pulse rounded-2xl border border-line bg-surface"
            />
          ))}
        </div>
      </section>
    );
  if (query.isError)
    return (
      <section
        role="alert"
        aria-label="خطای داشبورد ادمین"
        className="rounded-2xl border border-line bg-danger-soft p-5 text-danger"
      >
        <h2 className="text-base! font-bold">داشبورد دریافت نشد</h2>
        <p className="mt-2 text-base leading-8">{userErrorMessage(query.error.message)}</p>
        <button
          type="button"
          onClick={() => void query.refetch()}
          disabled={query.isFetching}
          className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-base font-semibold text-link disabled:opacity-60"
        >
          <RefreshCw size={18} aria-hidden="true" /> تلاش دوباره
        </button>
      </section>
    );
  const data = query.data;
  const attention = [
    {
      title: "در انتظار تکمیل اطلاعات",
      icon: Clock3,
      group: data.attention.waitingForCompletion,
      empty: "ساختمانی در انتظار تکمیل اطلاعات نیست.",
    },
    {
      title: "ساختمان‌های بدون مدیر",
      icon: UserRoundX,
      group: data.attention.withoutManager,
      empty: "ساختمان بدون مدیر وجود ندارد.",
    },
  ];
  return (
    <div className="grid min-w-0 gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base! font-bold text-ink">وضعیت سامانه در یک نگاه</h2>
        <button
          type="button"
          disabled={query.isFetching}
          onClick={() => void query.refetch()}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-link shadow-sm hover:bg-soft disabled:opacity-60"
        >
          <RefreshCw
            size={17}
            className={query.isFetching ? "animate-spin" : undefined}
            aria-hidden="true"
          />{" "}
          به‌روزرسانی
        </button>
      </div>
      <AdminSummaryCards summary={data.summary} />
      <div className="grid min-w-0 items-start gap-4 xl:grid-cols-2">
        {attention.map(({ title, icon: Icon, group, empty }) => (
          <section
            key={title}
            aria-label={title}
            className="min-w-0 rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-5"
          >
            <header className="mb-4 flex items-start justify-between gap-3 border-b border-line pb-4">
              <h2 className="flex items-center gap-2 text-base! font-bold text-ink">
                <Icon size={21} className="shrink-0 text-warning" aria-hidden="true" />
                {title}
              </h2>
              {group.count !== null && (
                <span className="shrink-0 rounded-lg bg-warning-soft px-2.5 py-1 text-sm font-bold text-warning">
                  {group.count.toLocaleString("fa-IR")} ساختمان
                </span>
              )}
            </header>
            <AdminBuildingList items={group.items} total={group.count} emptyMessage={empty} />
          </section>
        ))}
      </div>
      <section
        aria-label="ساختمان‌های اخیر"
        className="min-w-0 rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-5"
      >
        <h2 className="mb-4 flex items-center gap-2 text-base! font-bold text-ink">
          <Building2 size={21} className="text-link" aria-hidden="true" /> ساختمان‌های اخیر
        </h2>
        <AdminBuildingList
          items={data.recentBuildings}
          wide
          emptyMessage="ساختمانی در فهرست اخیر وجود ندارد."
        />
      </section>
      <section
        aria-label="درخواست‌های ثبت ساختمان"
        className="min-w-0 rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-5"
      >
        <h2 className="mb-4 flex items-center gap-2 text-base! font-bold text-ink">
          <ClipboardList size={21} className="text-link" aria-hidden="true" /> درخواست‌های ثبت
          ساختمان
        </h2>
        <p role="status" className="rounded-xl bg-soft p-4 text-sm leading-7 text-muted">
          {data.requestedBuildingsCount === null
            ? "اطلاعات درخواست‌ها در دسترس نیست."
            : data.requestedBuildingsCount === 0
              ? "در این گزارش، درخواستی برای ثبت ساختمان وجود ندارد."
              : `${data.requestedBuildingsCount.toLocaleString("fa-IR")} درخواست دریافت شده است؛ جزئیات درخواست‌ها در دسترس نیست.`}
        </p>
        <Link
          href={adminRoutes.buildingRequests}
          className="mt-3 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold text-link hover:bg-soft"
        >
          مشاهده فهرست درخواست‌های متقاضیان
        </Link>
      </section>
    </div>
  );
}
