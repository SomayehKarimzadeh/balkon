"use client";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { CheckCircle2, ChevronDown, LockKeyhole, Layers3, RefreshCw } from "lucide-react";
import { catalog, type PanelAccess } from "./panel-access";
import type { SelectedContext } from "@/types/building-context";
import { displayDate } from "@/lib/display-date";
import styles from "./more-panel.module.css";
export function PlanFeatures({ data, access }: { data: SelectedContext; access: PanelAccess }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const expiry = data.subscription?.expiresAt;
  const features = catalog.filter(([id]) => data.features?.[id]);
  const activeCount = features.filter(([id]) => access.allowed(id)).length;
  const featureRow = ([id, label]: (typeof features)[number]) => {
    const enabled = access.allowed(id);
    const required = access.required(id);
    return (
      <li key={id} className={styles.feature}>
        <span className={styles.featureName}>{label}</span>
        <span className={styles.status} data-active={enabled}>
          {enabled ? (
            <CheckCircle2 size={16} aria-hidden="true" />
          ) : (
            <LockKeyhole size={15} aria-hidden="true" />
          )}
          {enabled
            ? "فعال"
            : required && required !== "پایه" && required !== access.planName
              ? "نیازمند طرح " + required
              : "غیرفعال"}
        </span>
      </li>
    );
  };
  return (
    <div className={styles.plans}>
      <section className={`${styles.card} ${styles.subscription}`} aria-label="وضعیت اشتراک">
        <div className={styles.heading}>
          <span className={styles.headingIcon}>
            <Layers3 size={25} aria-hidden="true" />
          </span>
          <div>
            <span className={styles.eyebrow}>اشتراک ساختمان</span>
            <h2 className="font-bold">طرح {access.planName}</h2>
          </div>
        </div>
        <p className={styles.description}>
          امکانات قابل استفاده با توجه به طرح ساختمان و نقش شما مشخص می‌شوند.
        </p>
        <div className={styles.planMeta}>
          <span className={styles.status} data-active={access.active}>
            {access.active ? (
              <CheckCircle2 size={16} aria-hidden="true" />
            ) : (
              <Layers3 size={16} aria-hidden="true" />
            )}
            {access.active ? "اشتراک فعال" : "طرح پایه"}
          </span>
          {access.active && expiry && (
            <span>
              پایان اشتراک: <time dateTime={expiry}>{displayDate(expiry)}</time>
            </span>
          )}
        </div>
        <button
          type="button"
          className={styles.refresh}
          disabled={pending}
          aria-busy={pending}
          onClick={() => start(() => router.refresh())}
        >
          <RefreshCw
            size={17}
            className={pending ? "animate-spin" : undefined}
            aria-hidden="true"
          />
          {pending ? "در حال به‌روزرسانی…" : "به‌روزرسانی وضعیت اشتراک"}
        </button>
      </section>
      <section className={styles.card} aria-label="امکانات ساختمان">
        <div className={styles.featuresHeader}>
          <h2 className="font-bold">امکانات ساختمان</h2>
          <span>
            {activeCount.toLocaleString("fa-IR")} امکان فعال از{" "}
            {features.length.toLocaleString("fa-IR")}
          </span>
        </div>
        <p className={styles.description}>
          وضعیت دسترسی شما به هر امکان در مقابل آن نوشته شده است.
        </p>
        <ul className={styles.features}>{features.slice(0, 6).map(featureRow)}</ul>
        {features.length > 6 && (
          <>
            <ul className={styles.features} id={listId} hidden={!expanded}>
              {features.slice(6).map(featureRow)}
            </ul>
            <button
              type="button"
              className={styles.showAll}
              aria-expanded={expanded}
              aria-controls={listId}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded
                ? "نمایش امکانات کمتر"
                : `مشاهده همه امکانات (${features.length.toLocaleString("fa-IR")})`}
              <ChevronDown
                size={18}
                style={{ transform: expanded ? "rotate(180deg)" : undefined }}
                aria-hidden="true"
              />
            </button>
          </>
        )}
        {!features.length && (
          <p className={styles.description}>هنوز امکانات این ساختمان اعلام نشده است.</p>
        )}
      </section>
    </div>
  );
}
