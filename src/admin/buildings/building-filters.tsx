"use client";
import { useState, type FormEvent } from "react";
import { Filter, RotateCcw, Search } from "lucide-react";
import { PersianDateInput } from "@/components/ui/persian-date-input";
import { TextField, SelectField } from "../shared/form-field";
import { buildingStatuses, buildingTypes, buildingSorts } from "./filter-options";

export function BuildingFilters({
  onApply,
  busy,
}: {
  onApply: (query: URLSearchParams) => void;
  busy: boolean;
}) {
  const [version, setVersion] = useState(0);
  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const query = new URLSearchParams();
    for (const [key, value] of data)
      if (typeof value === "string" && value.trim()) query.set(key, value.trim());
    onApply(query);
  }
  return (
    <form
      key={version}
      onSubmit={apply}
      className="grid min-w-0 gap-4 rounded-2xl border border-line bg-surface p-4 sm:p-5"
      aria-label="فیلتر ساختمان‌ها"
    >
      <div className="grid min-w-0 gap-4 md:grid-cols-2">
        <TextField
          label="جست‌وجوی ساختمان"
          name="search"
          type="search"
          maxLength={200}
          placeholder="نام، کد یا نشانی ساختمان"
        />
        <SelectField label="وضعیت ساختمان" name="status" defaultValue="">
          <option value="">همه وضعیت‌ها</option>
          {buildingStatuses.map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </SelectField>
      </div>
      <details className="rounded-xl bg-soft px-4">
        <summary className="flex min-h-12 cursor-pointer items-center gap-2 text-base font-semibold text-link">
          <Filter size={19} aria-hidden="true" />
          فیلترهای بیشتر
        </summary>
        <div className="grid min-w-0 gap-4 pb-4 sm:grid-cols-2 xl:grid-cols-3">
          <TextField label="شهر" name="city" maxLength={100} />
          <SelectField label="نوع ساختمان" name="type" defaultValue="">
            <option value="">همه کاربری‌ها</option>
            {buildingTypes.slice(0, 4).map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </SelectField>
          <SelectField label="وضعیت مدیر" name="has_manager" defaultValue="">
            <option value="">همه ساختمان‌ها</option>
            <option value="1">دارای مدیر فعلی معتبر</option>
            <option value="0">بدون مدیر فعلی معتبر</option>
          </SelectField>
          <TextField
            label="سال ساخت از (شمسی)"
            name="construction_year_from"
            inputMode="numeric"
            maxLength={4}
            placeholder="۱۳۰۰"
          />
          <TextField
            label="سال ساخت تا (شمسی)"
            name="construction_year_to"
            inputMode="numeric"
            maxLength={4}
            placeholder="۱۵۰۰"
          />
          <PersianDateInput name="created_from" label="ثبت ساختمان از تاریخ" />
          <PersianDateInput name="created_to" label="ثبت ساختمان تا تاریخ" />
          <SelectField label="مرتب‌سازی بر اساس" name="sort_by" defaultValue="created_at">
            {buildingSorts.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </SelectField>
          <SelectField label="جهت مرتب‌سازی" name="sort_dir" defaultValue="desc">
            <option value="desc">نزولی</option>
            <option value="asc">صعودی</option>
          </SelectField>
          <label className="flex min-h-12 items-center gap-2 text-sm">
            <input
              className="size-5 accent-brand"
              name="has_empty_units"
              type="checkbox"
              value="1"
            />
            دارای واحد بدون عضو ثبت‌شده
          </label>
          <label className="flex min-h-12 items-center gap-2 text-sm">
            <input className="size-5 accent-brand" name="trashed" type="checkbox" value="1" />
            فقط ساختمان‌های حذف‌شده
          </label>
        </div>
      </details>
      <div className="flex flex-wrap items-end gap-3">
        <SelectField label="تعداد در هر صفحه" name="per_page" defaultValue="15">
          {[15, 30, 50, 100].map((size) => (
            <option key={size} value={size}>
              {size.toLocaleString("fa-IR")}
            </option>
          ))}
        </SelectField>
        <button
          type="submit"
          disabled={busy}
          className="flex min-h-12 items-center gap-2 rounded-xl bg-brand px-5 text-base font-bold text-white disabled:opacity-60"
        >
          <Search size={19} aria-hidden="true" />
          جست‌وجو
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            setVersion(version + 1);
            onApply(new URLSearchParams());
          }}
          className="flex min-h-12 items-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold text-link disabled:opacity-60"
        >
          <RotateCcw size={18} aria-hidden="true" />
          پاک‌کردن فیلترها
        </button>
      </div>
    </form>
  );
}
