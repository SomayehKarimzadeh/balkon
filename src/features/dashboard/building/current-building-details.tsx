"use client";
import { useId, useState } from "react";
import { Building2, Hash, House, Info, LockKeyhole, MapPin, Phone, RefreshCw } from "lucide-react";
import type { CurrentBuilding } from "@/types/current-building";
import { userErrorMessage } from "@/lib/user-error-message";
import { countText } from "@/lib/dashboard-metrics";
import { normalizeDigits } from "@/features/auth/shared/validation";
import { useCurrentBuilding } from "./use-current-building";
import { AdditionalBuildingDetailsDialog } from "./additional-building-details";

function BuildingProfile({
  building,
  additionalDetailsPlanActive,
  additionalDetailsAllowed,
  refresh,
  refreshing,
}: {
  building: CurrentBuilding;
  additionalDetailsPlanActive: boolean;
  additionalDetailsAllowed: boolean;
  refresh: () => void;
  refreshing: boolean;
}) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const accessHintId = useId();
  const canViewDetails = building.canViewAdditionalDetails && additionalDetailsAllowed;
  const location = [building.city, building.district].filter(Boolean).join("، ");
  const phone = building.phone ? normalizeDigits(building.phone).replace(/[\s()-]/g, "") : null;
  const callable = phone && /^\+?\d{5,15}$/.test(phone);
  return (
    <div className="grid min-w-0 gap-4">
      <section
        aria-label="مشخصات ساختمان"
        className="min-w-0 overflow-hidden rounded-2xl border border-line bg-surface shadow-sm"
      >
        <header className="flex flex-wrap items-start gap-4 border-b border-line bg-linear-to-l from-info-soft/60 to-surface p-4 sm:p-5">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl border border-line bg-surface text-link shadow-sm">
            <Building2 size={30} strokeWidth={1.5} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="mb-1 text-sm text-muted">مشخصات ساختمان</p>
            <h2 className="font-bold text-ink">
              <span className="text-xl font-extrabold leading-9 [overflow-wrap:anywhere] sm:text-2xl">
                {building.name ?? "ساختمان انتخاب‌شده"}
              </span>
            </h2>
            {building.nameEn && (
              <p dir="ltr" className="mt-1 text-right text-sm text-muted [overflow-wrap:anywhere]">
                {building.nameEn}
              </p>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              {building.typeLabel && (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-success-soft px-3 py-1 text-sm font-medium text-success">
                  <House size={15} aria-hidden="true" />
                  {building.typeLabel}
                </span>
              )}
              {building.code && (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1 text-sm text-muted">
                  <Hash size={14} aria-hidden="true" />
                  <span className="whitespace-nowrap">کد ساختمان</span>
                  <bdi className="whitespace-nowrap font-semibold text-ink">{building.code}</bdi>
                </span>
              )}
              {building.unitCount !== null && (
                <span className="rounded-lg border border-line bg-surface px-3 py-1 text-sm text-ink">
                  <strong className="text-base font-bold">{countText(building.unitCount)}</strong>{" "}
                  واحد
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={refresh}
            disabled={refreshing}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-3 text-sm font-semibold text-link hover:bg-soft disabled:opacity-60 max-lg:w-full"
          >
            <RefreshCw size={17} className={refreshing ? "animate-spin" : ""} aria-hidden="true" />
            به‌روزرسانی
          </button>
        </header>
        <div className="grid gap-4 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div className="min-w-0">
            {(building.address || location || building.postalCode) && (
              <section aria-label="نشانی ساختمان">
                <h3 className="mb-2 flex items-center gap-2 text-base font-bold text-ink">
                  <MapPin size={19} className="text-link" aria-hidden="true" />
                  نشانی ساختمان
                </h3>
                {location && <p className="mb-1 text-sm text-muted">{location}</p>}
                {building.address && (
                  <p className="text-base leading-8 text-ink [overflow-wrap:anywhere]">
                    {building.address}
                  </p>
                )}
                {building.postalCode && (
                  <p className="mt-2 text-sm text-muted">
                    کد پستی:{" "}
                    <bdi dir="ltr" className="font-semibold text-ink">
                      {building.postalCode}
                    </bdi>
                  </p>
                )}
              </section>
            )}
            {building.phone && (
              <div className="mt-3">
                {callable ? (
                  <a
                    href={`tel:${phone}`}
                    className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-line bg-soft px-3 text-base font-semibold text-link"
                  >
                    <Phone size={18} aria-hidden="true" />
                    تماس با ساختمان <bdi dir="ltr">{building.phone}</bdi>
                  </a>
                ) : (
                  <p className="text-sm text-muted">
                    تلفن ساختمان:{" "}
                    <bdi dir="ltr" className="text-ink">
                      {building.phone}
                    </bdi>
                  </p>
                )}
              </div>
            )}
            {!building.address && !location && !building.postalCode && !building.phone && (
              <p className="text-sm leading-7 text-muted">
                نشانی و اطلاعات تماس هنوز ثبت نشده است.
              </p>
            )}
          </div>
          <div className="flex flex-col items-stretch justify-center gap-2 lg:max-w-64 lg:min-w-56">
            <button
              type="button"
              aria-haspopup="dialog"
              aria-describedby={canViewDetails ? undefined : accessHintId}
              disabled={!canViewDetails}
              onClick={() => setDetailsOpen(true)}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line bg-soft px-4 text-base font-semibold text-link hover:bg-info-soft disabled:cursor-not-allowed disabled:text-muted disabled:opacity-75"
            >
              {canViewDetails ? (
                <Info size={19} aria-hidden="true" />
              ) : (
                <LockKeyhole size={19} aria-hidden="true" />
              )}
              مشخصات تکمیلی
            </button>
            {!canViewDetails && (
              <p id={accessHintId} className="text-center text-sm leading-7 text-muted">
                {additionalDetailsPlanActive
                  ? "نمایش مشخصات تکمیلی برای این ساختمان فعال نشده است."
                  : "نیازمند اشتراک فعال طرح برنزی و بالاتر"}
              </p>
            )}
          </div>
        </div>
      </section>
      {detailsOpen && canViewDetails && (
        <AdditionalBuildingDetailsDialog
          details={building.details}
          onClose={() => setDetailsOpen(false)}
        />
      )}
    </div>
  );
}

export function CurrentBuildingDetails({
  contextCode,
  additionalDetailsPlanActive,
  additionalDetailsAllowed,
}: {
  contextCode: string;
  additionalDetailsPlanActive: boolean;
  additionalDetailsAllowed: boolean;
}) {
  const query = useCurrentBuilding(contextCode);
  if (query.isPending)
    return (
      <section
        role="status"
        aria-label="دریافت مشخصات ساختمان"
        className="rounded-2xl border border-line bg-surface p-5 text-muted"
      >
        <p className="text-base">در حال دریافت مشخصات ساختمان…</p>
        <div aria-hidden="true" className="mt-4 h-32 animate-pulse rounded-xl bg-soft" />
      </section>
    );
  if (query.error)
    return (
      <section
        role="alert"
        aria-label="خطا در دریافت مشخصات ساختمان"
        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-danger-soft p-5 text-danger"
      >
        <p className="text-base leading-8">
          {userErrorMessage(query.error.message, "مشخصات ساختمان دریافت نشد؛ دوباره تلاش کنید.")}
        </p>
        <button
          type="button"
          onClick={() => void query.refetch()}
          className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-base font-semibold"
        >
          <RefreshCw size={17} aria-hidden="true" />
          تلاش دوباره
        </button>
      </section>
    );
  return (
    <BuildingProfile
      building={query.data}
      additionalDetailsPlanActive={additionalDetailsPlanActive}
      additionalDetailsAllowed={additionalDetailsAllowed}
      refresh={() => void query.refetch()}
      refreshing={query.isFetching}
    />
  );
}
