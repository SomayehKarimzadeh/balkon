"use client";
import { useId, useState } from "react";
import {
  Building2,
  House,
  Layers3,
  MoveVertical,
  PencilLine,
  Ruler,
  Save,
  CalendarDays,
  Settings2,
  type LucideIcon,
} from "lucide-react";
import type { AdditionalBuildingDetails } from "@/types/current-building";
import { normalizeDigits } from "@/features/auth/shared/validation";
import { Modal } from "../shared/modal";

type Field = {
  key: keyof AdditionalBuildingDetails;
  label: string;
  icon: LucideIcon;
  kind: "area" | "count" | "text";
  unit?: string;
};
const fields: Field[] = [
  { key: "totalLandArea", label: "مساحت زمین", icon: Ruler, kind: "area", unit: "مترمربع" },
  { key: "totalBuiltArea", label: "زیربنای ساختمان", icon: Ruler, kind: "area", unit: "مترمربع" },
  { key: "constructionYear", label: "سال ساخت", icon: CalendarDays, kind: "count" },
  { key: "totalFloorsCount", label: "تعداد طبقات", icon: Layers3, kind: "count" },
  { key: "totalUnitsCount", label: "تعداد واحدها", icon: House, kind: "count" },
  { key: "elevatorCount", label: "تعداد آسانسورها", icon: MoveVertical, kind: "count" },
  { key: "structureTypeLabel", label: "نوع سازه", icon: Building2, kind: "text" },
  { key: "heatingSystemLabel", label: "سیستم گرمایش", icon: Settings2, kind: "text" },
  { key: "coolingSystemLabel", label: "سیستم سرمایش", icon: Settings2, kind: "text" },
  { key: "ownershipDocumentStatus", label: "وضعیت سند مالکیت", icon: House, kind: "text" },
];
type Draft = Record<keyof AdditionalBuildingDetails, string>;
function initialDraft(details: AdditionalBuildingDetails | null): Draft {
  return Object.fromEntries(
    fields.map(({ key }) => [key, details?.[key] == null ? "" : String(details[key])]),
  ) as Draft;
}
function digits(value: string | number) {
  return String(value).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
}
function fieldError(field: Field, value: string) {
  if (!value.trim() || field.kind === "text") return undefined;
  const number = normalizeDigits(value.trim()).replaceAll("٫", ".");
  if (field.kind === "count" && !/^\d+$/.test(number)) return "عدد صحیح صفر یا بیشتر وارد کنید.";
  if (field.kind === "area" && !/^\d+(?:\.\d+)?$/.test(number))
    return "مساحت را با عدد صفر یا بیشتر وارد کنید.";
  if (
    !Number.isFinite(Number(number)) ||
    (field.kind === "count" && !Number.isSafeInteger(Number(number)))
  )
    return "عدد واردشده بیش از حد بزرگ است.";
}

export function AdditionalBuildingDetailsDialog({
  details,
  onClose,
}: {
  details: AdditionalBuildingDetails | null;
  onClose: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(() => initialDraft(details));
  const id = useId();
  const visible = fields.filter(({ key }) => details?.[key] != null);
  function cancelEdit() {
    setDraft(initialDraft(details));
    setEditing(false);
  }
  return (
    <Modal
      title="مشخصات تکمیلی ساختمان"
      description="ظرفیت، ابعاد و تأسیسات ساختمان"
      compact
      onClose={onClose}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-info-soft/40 px-4 py-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-surface text-link">
            <Building2 size={24} strokeWidth={1.6} aria-hidden="true" />
          </span>
          <div>
            <p className="text-base font-bold text-ink">اطلاعات فنی ساختمان</p>
            <p className="mt-0.5 text-sm text-muted">
              {editing ? "ویرایش پیش‌نویس مشخصات" : "مشخصات ثبت‌شده ساختمان"}
            </p>
          </div>
        </div>
        {!editing ? (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-3 text-sm font-semibold text-link shadow-xs hover:bg-soft"
          >
            <PencilLine size={17} aria-hidden="true" /> ویرایش مشخصات
          </button>
        ) : (
          <span className="rounded-lg bg-warning-soft px-3 py-1 text-sm font-semibold text-warning">
            پیش‌نویس
          </span>
        )}
      </div>
      <div className="max-h-[55dvh] overflow-y-auto overscroll-contain p-4 sm:p-5">
        {editing ? (
          <form
            aria-label="ویرایش مشخصات تکمیلی"
            onSubmit={(event) => event.preventDefault()}
            className="grid gap-4"
          >
            <p
              role="status"
              className="rounded-xl border border-line bg-warning-soft p-3 text-sm leading-7 text-warning"
            >
              امکان ثبت تغییرات هنوز فعال نیست. این تغییرات فقط پیش‌نویس هستند و با بستن پنجره پاک
              می‌شوند.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {fields.map((field) => {
                const error = fieldError(field, draft[field.key]);
                return (
                  <div key={field.key} className="grid min-w-0 content-start gap-2">
                    <label
                      htmlFor={`${id}-${field.key}`}
                      className="text-sm font-semibold text-ink"
                    >
                      {field.label}
                      {field.unit && (
                        <span className="ms-1 font-normal text-muted">({field.unit})</span>
                      )}
                    </label>
                    <input
                      id={`${id}-${field.key}`}
                      type="text"
                      dir={field.kind === "text" ? "rtl" : "ltr"}
                      inputMode={
                        field.kind === "text"
                          ? "text"
                          : field.kind === "area"
                            ? "decimal"
                            : "numeric"
                      }
                      value={draft[field.key]}
                      maxLength={field.kind === "text" ? 200 : 20}
                      aria-invalid={Boolean(error)}
                      aria-describedby={error ? `${id}-${field.key}-error` : undefined}
                      onChange={(event) => setDraft({ ...draft, [field.key]: event.target.value })}
                      className="min-h-12 w-full min-w-0 rounded-xl border border-line bg-surface px-3 py-2 text-right text-base text-ink outline-none focus:border-link focus:ring-2 focus:ring-link/20 aria-invalid:border-danger"
                    />
                    {error && (
                      <p id={`${id}-${field.key}-error`} className="text-sm leading-7 text-danger">
                        {error}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </form>
        ) : visible.length ? (
          <dl className="grid gap-3 sm:grid-cols-2">
            {visible.map(({ key, label, icon: Icon, unit }) => (
              <div
                key={key}
                className="min-w-0 rounded-2xl border border-line bg-linear-to-bl from-soft to-surface p-4 shadow-xs"
              >
                <dt className="mb-4 flex items-center gap-2 text-sm text-muted">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-line bg-surface text-link">
                    <Icon size={17} aria-hidden="true" />
                  </span>
                  {label}
                </dt>
                <dd className="text-2xl font-extrabold text-ink [overflow-wrap:anywhere]">
                  <bdi>{digits(details![key]!)}</bdi>
                  {unit && <span className="ms-2 text-sm font-normal text-muted">{unit}</span>}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <div role="status" className="rounded-xl bg-soft p-5 text-center text-muted">
            <p className="text-base leading-8">هنوز مشخصات تکمیلی برای این ساختمان ثبت نشده است.</p>
          </div>
        )}
      </div>
      <footer className="flex flex-wrap items-center justify-start gap-3 border-t border-line bg-surface p-4">
        {editing && (
          <button
            type="button"
            disabled
            title="ثبت تغییرات هنوز فعال نیست"
            className="inline-flex min-h-12 cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-soft px-4 text-sm font-semibold text-muted"
          >
            <Save size={18} aria-hidden="true" /> ذخیره تغییرات (به‌زودی)
          </button>
        )}
        {editing && (
          <button
            type="button"
            onClick={cancelEdit}
            className="min-h-12 rounded-xl border border-line bg-surface px-4 text-base font-semibold text-link hover:bg-soft"
          >
            لغو ویرایش
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="min-h-12 rounded-xl border border-line bg-surface px-5 text-base font-semibold text-ink hover:bg-soft"
        >
          بستن
        </button>
      </footer>
    </Modal>
  );
}
