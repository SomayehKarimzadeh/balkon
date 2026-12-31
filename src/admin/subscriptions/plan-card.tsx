import { Building2, Layers3 } from "lucide-react";
import type { SubscriptionPlan } from "./types";

export function SubscriptionPlanCard({ plan }: { plan: SubscriptionPlan }) {
  const bronze = plan.code === "BRONZE";
  return (
    <article
      aria-label={`پلن ${plan.name}`}
      className="relative isolate min-w-0 overflow-hidden rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-6"
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-16 -end-16 -z-10 size-48 rounded-full blur-3xl ${bronze ? "bg-warning-soft" : "bg-info-soft"}`}
      />
      <div className="flex items-center justify-between gap-3">
        <span
          className={`grid size-14 shrink-0 place-items-center rounded-2xl border ${bronze ? "border-warning/20 bg-warning-soft text-warning" : "border-link/15 bg-info-soft text-link"}`}
        >
          <Layers3 size={28} aria-hidden="true" />
        </span>
        <span className="flex items-center gap-2 text-sm text-muted">
          <Building2 size={17} aria-hidden="true" />
          اشتراک ساختمان
        </span>
      </div>
      <h2 className="mt-6 text-2xl! font-extrabold text-ink [overflow-wrap:anywhere]">
        {plan.name}
      </h2>
      <dl className="mt-6 border-t border-line pt-4">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-base text-muted">سطح پلن</dt>
          <dd
            className={`grid min-h-12 min-w-12 place-items-center rounded-xl px-3 text-xl font-bold tabular-nums ${bronze ? "bg-warning-soft text-warning" : "bg-info-soft text-link"}`}
          >
            <bdi>{plan.level.toLocaleString("fa-IR")}</bdi>
          </dd>
        </div>
      </dl>
    </article>
  );
}
