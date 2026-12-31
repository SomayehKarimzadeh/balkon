"use client";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Ban, CheckCircle2, Layers3, Pencil, Plus, RefreshCw } from "lucide-react";
import { PageLoading } from "@/components/ui/page-loading";
import { QueryError } from "../shared/query-feedback";
import { ConfirmAction } from "../shared/confirm-action";
import { getBuildingSubscriptions, cancelSubscription } from "../services/building-subscriptions";
import { SubscriptionForm } from "./subscription-form";
import { subscriptionStatusLabels, type BuildingSubscription } from "./building-subscription";

function dateTime(value: string) {
  return new Intl.DateTimeFormat("fa-IR", {
    timeZone: "Asia/Tehran",
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(value));
}
export function BuildingSubscriptions({
  buildingId,
  buildingName,
}: {
  buildingId: string;
  buildingName: string;
}) {
  const client = useQueryClient();
  const [editing, setEditing] = useState<BuildingSubscription | "new" | null>(null);
  const [canceling, setCanceling] = useState<BuildingSubscription | null>(null);
  const [notice, setNotice] = useState("");
  const query = useQuery({
    queryKey: ["admin", "building-subscriptions", buildingId],
    queryFn: () => getBuildingSubscriptions(buildingId),
    retry: false,
    gcTime: 0,
  });
  function refresh() {
    void client.invalidateQueries({ queryKey: ["admin", "building-subscriptions", buildingId] });
    void client.invalidateQueries({ queryKey: ["admin", "building", buildingId] });
    void client.invalidateQueries({ queryKey: ["admin", "buildings"] });
  }
  return (
    <section
      id="building-subscriptions"
      aria-label="اشتراک‌های ساختمان"
      className="grid min-w-0 scroll-mt-24 gap-4 rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-5"
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg! font-bold">
            <Layers3 size={23} className="text-link" aria-hidden="true" />
            اشتراک و پلن ساختمان
          </h2>
          <p className="mt-2 text-sm leading-7 text-muted">
            تاریخچه اشتراک‌ها و مدیریت بازه دسترسی
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setNotice("");
              setEditing("new");
            }}
            className="flex min-h-12 items-center gap-2 rounded-xl bg-brand px-4 text-base font-bold text-white"
          >
            <Plus size={19} aria-hidden="true" />
            تخصیص پلن
          </button>
          <button
            type="button"
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
            className="flex min-h-12 items-center gap-2 rounded-xl border border-line px-3 text-sm font-semibold text-link disabled:opacity-60"
          >
            <RefreshCw size={18} aria-hidden="true" />
            به‌روزرسانی اشتراک‌ها
          </button>
        </div>
      </header>
      {notice && (
        <p
          role="status"
          className="flex items-start gap-2 rounded-xl bg-success-soft p-3 text-base leading-8 text-success"
        >
          <CheckCircle2 size={22} className="mt-1 shrink-0" aria-hidden="true" />
          {notice}
        </p>
      )}
      {query.isPending ? (
        <PageLoading message="در حال دریافت اشتراک‌های ساختمان" />
      ) : query.isError ? (
        <QueryError error={query.error} onRetry={() => void query.refetch()} />
      ) : !query.data.length ? (
        <p role="status" className="rounded-xl bg-soft p-5 text-base leading-8 text-muted">
          اشتراکی برای این ساختمان ثبت نشده است.
        </p>
      ) : (
        <div className={`grid min-w-0 gap-4 ${query.data.length > 1 ? "xl:grid-cols-2" : ""}`}>
          {query.data.map((item) => {
            const closed = item.status === "expired" || item.status === "canceled";
            return (
              <article
                key={item.id}
                aria-label={`اشتراک ${item.plan.name}`}
                className="min-w-0 rounded-2xl border border-line p-4"
              >
                <header className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-lg font-bold">{item.plan.name}</h3>
                  {subscriptionStatusLabels[item.effectiveStatus] && (
                    <span
                      className={`rounded-lg px-3 py-1 text-sm font-bold ${item.effectiveStatus === "active" ? "bg-success-soft text-success" : "bg-warning-soft text-warning"}`}
                    >
                      {subscriptionStatusLabels[item.effectiveStatus]}
                    </span>
                  )}
                </header>
                <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div>
                    <dt className="text-sm text-muted">شروع اشتراک</dt>
                    <dd className="mt-1 text-base leading-8">{dateTime(item.startedAt)}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted">پایان دسترسی</dt>
                    <dd className="mt-1 text-base leading-8">
                      {item.expiresAt ? dateTime(item.expiresAt) : "بدون تاریخ پایان"}
                    </dd>
                  </div>
                  {item.notes && (
                    <div>
                      <dt className="text-sm text-muted">یادداشت</dt>
                      <dd className="mt-1 text-base leading-8 [overflow-wrap:anywhere]">
                        {item.notes}
                      </dd>
                    </div>
                  )}
                </dl>
                {!closed && (
                  <footer className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
                    <button
                      type="button"
                      disabled={query.isFetching}
                      onClick={() => {
                        setNotice("");
                        setEditing(item);
                      }}
                      className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-line px-4 text-sm font-bold text-link disabled:opacity-60"
                    >
                      <Pencil size={18} aria-hidden="true" />
                      ویرایش اشتراک
                    </button>
                    <button
                      type="button"
                      disabled={query.isFetching}
                      onClick={() => {
                        setNotice("");
                        setCanceling(item);
                      }}
                      className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-danger/20 px-4 text-sm font-bold text-danger disabled:opacity-60"
                    >
                      <Ban size={18} aria-hidden="true" />
                      ابطال اشتراک
                    </button>
                  </footer>
                )}
              </article>
            );
          })}
        </div>
      )}
      {editing && (
        <SubscriptionForm
          key={editing === "new" ? "new" : editing.id}
          buildingId={buildingId}
          buildingName={buildingName}
          subscription={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            setNotice("اطلاعات اشتراک با موفقیت ثبت شد.");
            refresh();
          }}
        />
      )}
      {canceling && (
        <ConfirmAction
          title="ابطال اشتراک ساختمان"
          description={`اشتراک «${canceling.plan.name}» برای «${buildingName}» باطل شود؟ اگر این اشتراک اکنون مؤثر باشد، دسترسی‌های آن از همین لحظه قطع می‌شوند. سابقه اشتراک باقی می‌ماند.`}
          confirmLabel="تأیید ابطال اشتراک"
          onClose={() => setCanceling(null)}
          onConfirm={async () => {
            await cancelSubscription(buildingId, canceling.id);
            setCanceling(null);
            setNotice("اشتراک با موفقیت باطل شد.");
            refresh();
          }}
        />
      )}
    </section>
  );
}
