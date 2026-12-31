"use client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { adminRoutes } from "../routes";
import { CircleAlert, Layers3, RefreshCw } from "lucide-react";
import { PageLoading } from "@/components/ui/page-loading";
import { userErrorMessage } from "@/lib/user-error-message";
import { getSubscriptionPlans } from "../services/subscription-plans";
import { SubscriptionPlanCard } from "./plan-card";

export function SubscriptionPlansScreen() {
  const query = useQuery({
    queryKey: ["admin", "subscription-plans"],
    queryFn: getSubscriptionPlans,
    retry: false,
    gcTime: 0,
    staleTime: 30000,
  });
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-5 rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-6">
        <div className="flex min-w-0 items-start gap-3 sm:gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand text-[#f3d49a] sm:size-14">
            <Layers3 size={27} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h1 className="text-xl font-extrabold sm:text-2xl">پلن‌های اشتراک</h1>
            <p className="mt-2 text-sm leading-7 text-muted">
              گزینه‌های اشتراک ساختمان‌ها، به ترتیب سطح پلن
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void query.refetch()}
          disabled={query.isFetching}
          className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line bg-soft px-4 text-sm font-semibold text-link hover:bg-info-soft disabled:opacity-60"
        >
          <RefreshCw
            size={18}
            aria-hidden="true"
            className={query.isFetching ? "motion-safe:animate-spin" : undefined}
          />
          به‌روزرسانی
        </button>
      </header>
      <Link
        href={adminRoutes.buildings}
        className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-base font-semibold text-link hover:bg-soft"
      >
        <Layers3 size={19} aria-hidden="true" />
        مدیریت اشتراک ساختمان‌ها
      </Link>
      {query.isPending ? (
        <PageLoading message="در حال دریافت پلن‌های اشتراک" />
      ) : query.isError ? (
        <section
          role="alert"
          aria-label="خطای دریافت پلن‌ها"
          className="rounded-2xl border border-danger/20 bg-danger-soft p-5 text-danger"
        >
          <p className="flex items-start gap-2 text-base leading-8">
            <CircleAlert size={22} className="mt-1 shrink-0" aria-hidden="true" />
            {userErrorMessage(query.error.message)}
          </p>
          <button
            type="button"
            onClick={() => void query.refetch()}
            className="mt-4 flex min-h-12 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-bold text-link"
          >
            <RefreshCw size={18} aria-hidden="true" />
            تلاش دوباره
          </button>
        </section>
      ) : query.data.length === 0 ? (
        <section
          role="status"
          className="grid justify-items-center gap-3 rounded-3xl border border-line bg-surface p-8 text-center"
        >
          <Layers3 size={36} className="text-muted" aria-hidden="true" />
          <h2 className="text-lg! font-bold">پلنی برای نمایش وجود ندارد</h2>
          <p className="text-base leading-8 text-muted">
            فهرست پلن‌های اشتراک در حال حاضر خالی است.
          </p>
        </section>
      ) : (
        <section aria-label="گزینه‌های پلن اشتراک" className="grid min-w-0 gap-4">
          <p className="text-sm text-muted">
            {query.data.length.toLocaleString("fa-IR")} پلن دریافت‌شده
          </p>
          <div className="grid min-w-0 gap-4 sm:grid-cols-2">
            {query.data.map((plan) => (
              <SubscriptionPlanCard key={plan.id} plan={plan} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
