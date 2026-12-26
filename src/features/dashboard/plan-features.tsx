import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { CheckCircle2, LockKeyhole, Layers3 } from "lucide-react";
import { catalog, type PanelAccess } from "./panel-access";
import type { SelectedContext } from "@/types/building-context";

export function PlanFeatures({ data, access }: { data: SelectedContext; access: PanelAccess }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const expiry = data.subscription?.expiresAt;
  const features = catalog.filter(([id]) => data.features?.[id]);
  const list = (items: typeof features) => (
    <div className="grid gap-2 sm:grid-cols-2">
      {items.map(([id, label]) => {
        const enabled = access.allowed(id);
        const required = access.required(id);
        return (
          <div
            key={id}
            className="flex min-h-12 items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[13px]"
          >
            <span>{label}</span>
            <span
              className={
                "inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold " +
                (enabled
                  ? "bg-emerald-50 text-emerald-800"
                  : required === "برنزی"
                    ? "bg-orange-50 text-orange-900"
                    : "bg-slate-100 text-slate-600")
              }
            >
              {enabled ? <CheckCircle2 size={14} /> : <LockKeyhole size={13} />}
              {enabled
                ? "فعال"
                : required && required !== "پایه" && required !== access.planName
                  ? "طرح " + required
                  : "غیرفعال"}
            </span>
          </div>
        );
      })}
    </div>
  );
  return (
    <section className="grid gap-3">
      <div className="rounded-2xl bg-linear-to-l from-[#09233f] to-[#1a476a] p-4 text-white sm:p-5">
        <div className="flex items-center gap-2">
          <Layers3 size={22} className="text-amber-300" />
          <h2 className="text-lg! font-bold">طرح {access.planName}</h2>
        </div>
        <p className="mt-2 text-[13px] leading-6 text-blue-50">
          {access.planName === "پایه"
            ? "با اشتراک برنزی، امکانات بیشتری برای ساختمان شما باز می‌شود."
            : "امکانات فعال به اشتراک ساختمان و نقش شما بستگی دارد."}
        </p>
        {access.active && expiry && (
          <p className="mt-1 text-xs">
            پایان اشتراک · {new Date(expiry).toLocaleDateString("fa-IR")}
          </p>
        )}
        <button
          className="mt-3 min-h-11 rounded-xl border border-white/30 bg-white/10 px-4 text-xs! font-bold! hover:bg-white/20 disabled:opacity-60"
          disabled={pending}
          onClick={() => start(() => router.refresh())}
        >
          {pending ? "در حال بررسی…" : "بررسی دوبارهٔ اشتراک"}
        </button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-1">
        <h2 className="text-base! font-bold">امکانات ساختمان</h2>
        <span className="flex items-center gap-1 text-xs text-muted">
          <LockKeyhole size={13} />
          در دسترس شما نیست
        </span>
      </div>
      {list(features.slice(0, 6))}
      {features.length > 6 && (
        <details>
          <summary className="flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-sm font-bold text-brand hover:bg-slate-50">
            سایر امکانات ({(features.length - 6).toLocaleString("fa-IR")})
          </summary>
          <div className="mt-2">{list(features.slice(6))}</div>
        </details>
      )}
      {!features.length && (
        <p className="text-sm text-muted">برای این ساختمان هنوز قابلیتی اعلام نشده است.</p>
      )}
    </section>
  );
}
