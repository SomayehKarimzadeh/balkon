"use client";
import Link from "next/link";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Ban, CheckCircle2, Layers3, RefreshCw, ShieldCheck } from "lucide-react";
import { PageLoading } from "@/components/ui/page-loading";
import { getBuilding, setBuildingSuspended } from "../services/buildings";
import { QueryError } from "../shared/query-feedback";
import { ConfirmAction } from "../shared/confirm-action";
import { adminRoutes } from "../routes";
import { BuildingStatus } from "./building-status";
import { BuildingInformation } from "./building-information";
import { BuildingSubscriptions } from "../subscriptions/building-subscriptions";
export function BuildingDetailScreen({ id }: { id: string }) {
  const client = useQueryClient();
  const [confirming, setConfirming] = useState(false);
  const [notice, setNotice] = useState("");
  const query = useQuery({
    queryKey: ["admin", "building", id],
    queryFn: () => getBuilding(id),
    retry: false,
    gcTime: 0,
  });
  const data = query.data;
  return (
    <>
      <Link
        href={adminRoutes.buildings}
        className="inline-flex min-h-12 items-center gap-2 text-base font-semibold text-link"
      >
        <ArrowRight size={20} aria-hidden="true" />
        بازگشت به ساختمان‌ها
      </Link>
      {query.isPending ? (
        <PageLoading message="در حال دریافت مشخصات ساختمان" />
      ) : query.isError ? (
        <QueryError error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        data && (
          <>
            <header className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-line bg-surface p-5 shadow-sm">
              <div className="min-w-0">
                <h1 className="text-2xl font-extrabold [overflow-wrap:anywhere]">{data.name}</h1>
                <div className="mt-3">
                  <BuildingStatus status={data.status} label={data.statusLabel} />
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href="#building-subscriptions"
                  className="flex min-h-12 items-center gap-2 rounded-xl bg-brand px-4 text-base font-bold text-white"
                >
                  <Layers3 size={19} aria-hidden="true" />
                  مدیریت اشتراک
                </a>
                <button
                  type="button"
                  disabled={query.isFetching}
                  onClick={() => void query.refetch()}
                  className="flex min-h-12 items-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold text-link disabled:opacity-60"
                >
                  <RefreshCw size={18} aria-hidden="true" />
                  به‌روزرسانی مشخصات
                </button>
                {["active", "waiting_setup", "waiting_assign_manager", "suspended"].includes(
                  data.status ?? "",
                ) && (
                  <button
                    type="button"
                    disabled={query.isFetching}
                    onClick={() => {
                      setNotice("");
                      setConfirming(true);
                    }}
                    className="flex min-h-12 items-center gap-2 rounded-xl border border-line px-4 text-sm font-bold text-danger disabled:opacity-60"
                  >
                    {data.status === "suspended" ? (
                      <ShieldCheck size={19} aria-hidden="true" />
                    ) : (
                      <Ban size={19} aria-hidden="true" />
                    )}
                    {data.status === "suspended" ? "رفع تعلیق" : "تعلیق ساختمان"}
                  </button>
                )}
              </div>
            </header>
            {notice && (
              <p
                role="status"
                className="flex items-center gap-2 rounded-xl bg-success-soft p-4 text-base text-success"
              >
                <CheckCircle2 size={21} aria-hidden="true" />
                {notice}
              </p>
            )}
            <BuildingInformation building={data} />
            <BuildingSubscriptions buildingId={id} buildingName={data.name} />
            {confirming && (
              <ConfirmAction
                title={data.status === "suspended" ? "رفع تعلیق ساختمان" : "تعلیق ساختمان"}
                description={
                  data.status === "suspended"
                    ? `تعلیق «${data.name}» برداشته شود؟ اعتبار مدیر و تکمیل راه‌اندازی دوباره بررسی می‌شود.`
                    : `«${data.name}» تعلیق شود؟ ورود مدیر و همه ساکنان این ساختمان بسته می‌شود. زمان دوره‌های مدیریت و اشتراک‌ها همچنان ادامه دارد.`
                }
                confirmLabel={
                  data.status === "suspended" ? "تأیید رفع تعلیق" : "تأیید تعلیق ساختمان"
                }
                onClose={() => setConfirming(false)}
                onConfirm={async () => {
                  await setBuildingSuspended(id, data.status !== "suspended");
                  setConfirming(false);
                  setNotice("وضعیت ساختمان با موفقیت تغییر کرد.");
                  void client.invalidateQueries({ queryKey: ["admin", "building", id] });
                  void client.invalidateQueries({ queryKey: ["admin", "buildings"] });
                  void client.invalidateQueries({ queryKey: ["admin", "dashboard"] });
                }}
              />
            )}
          </>
        )
      )}
    </>
  );
}
