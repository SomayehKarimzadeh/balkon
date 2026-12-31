"use client";
import { Layers3, LockKeyhole, RefreshCw } from "lucide-react";
import { userErrorMessage } from "@/lib/user-error-message";
import { BuildingSchematic } from "./building-schematic";
import { useCurrentBuilding } from "./use-current-building";

export function CurrentBuildingSchematic({
  contextCode,
  allowed,
}: {
  contextCode: string;
  allowed: boolean;
}) {
  const query = useCurrentBuilding(contextCode, allowed);
  if (allowed && query.isSuccess && query.data.schematic !== null)
    return <BuildingSchematic units={query.data.schematic} unitCount={query.data.unitCount} />;

  return (
    <section
      id="unit-list"
      aria-label="شماتیک ساختمان"
      className="min-w-0 rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-5"
    >
      <h2 className="mb-4 flex items-center gap-2 text-base! font-bold text-ink">
        <Layers3 size={21} className="text-link" aria-hidden="true" />
        شماتیک ساختمان
      </h2>
      {!allowed ? (
        <p className="flex items-start gap-2 rounded-xl bg-soft p-4 text-sm leading-7 text-muted">
          <LockKeyhole size={19} className="mt-1 shrink-0" aria-hidden="true" />
          نمایش شماتیک ساختمان برای دسترسی فعلی شما فعال نیست.
        </p>
      ) : query.isPending ? (
        <div role="status" className="text-sm leading-7 text-muted">
          <p>در حال دریافت شماتیک ساختمان…</p>
          <div aria-hidden="true" className="mt-3 h-28 animate-pulse rounded-xl bg-soft" />
        </div>
      ) : query.isError ? (
        <div
          role="alert"
          aria-label="خطا در دریافت شماتیک ساختمان"
          className="rounded-xl bg-danger-soft p-4 text-danger"
        >
          <p className="text-sm leading-7">
            {userErrorMessage(query.error.message, "شماتیک ساختمان دریافت نشد؛ دوباره تلاش کنید.")}
          </p>
          <button
            type="button"
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
            className="mt-3 inline-flex min-h-12 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-ink disabled:opacity-60"
          >
            <RefreshCw size={17} aria-hidden="true" />
            دریافت دوباره شماتیک
          </button>
        </div>
      ) : (
        <p role="status" className="rounded-xl bg-soft p-4 text-sm leading-7 text-muted">
          اطلاعات شماتیک ساختمان هنوز در دسترس نیست.
        </p>
      )}
    </section>
  );
}
