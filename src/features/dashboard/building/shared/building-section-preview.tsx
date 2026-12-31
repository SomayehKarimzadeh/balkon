import { Clock3, Plus, Search, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function BuildingSectionPreview({
  title,
  description,
  icon: Icon,
  actionLabel,
  searchLabel,
  children,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
  actionLabel: string;
  searchLabel: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className="min-w-0 overflow-hidden rounded-2xl border border-line bg-surface shadow-sm"
    >
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line p-4 sm:p-5">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-info-soft text-link">
            <Icon size={25} strokeWidth={1.6} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base! font-bold text-ink">{title}</h2>
            <p className="mt-1 text-sm leading-7 text-muted">{description}</p>
          </div>
        </div>
        <button
          type="button"
          disabled
          className="inline-flex min-h-12 cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-line bg-soft px-4 text-base font-semibold text-muted max-sm:w-full"
        >
          <Plus size={19} aria-hidden="true" />
          {actionLabel}
        </button>
      </header>
      <div className="grid gap-5 p-4 sm:p-5">
        <div className="flex items-start gap-3 rounded-xl border border-line bg-info-soft/50 p-4">
          <Clock3 size={21} className="mt-1 shrink-0 text-link" aria-hidden="true" />
          <div>
            <p className="text-base font-bold text-ink">پیش‌نمایش این بخش</p>
            <p className="mt-1 text-sm leading-7 text-muted">
              این بخش در حال آماده‌سازی است. نمایش اطلاعات و امکان ثبت، به‌زودی فعال می‌شود.
            </p>
          </div>
          <span className="ms-auto shrink-0 rounded-lg bg-surface px-2.5 py-1 text-sm font-medium text-link max-[380px]:hidden">
            به‌زودی
          </span>
        </div>
        <label className="grid gap-2 text-base font-medium text-ink">
          {searchLabel}
          <span className="flex min-h-12 items-center gap-2 rounded-xl border border-line bg-soft px-3 text-muted">
            <Search size={20} className="shrink-0" aria-hidden="true" />
            <input
              type="search"
              disabled
              placeholder="پس از فعال شدن این بخش، جست‌وجو در دسترس است"
              className="min-h-12 w-full min-w-0 cursor-not-allowed bg-transparent text-sm outline-none placeholder:text-muted"
            />
          </span>
        </label>
        {children}
      </div>
    </section>
  );
}

export function PreviewFeatureCard({
  title,
  description,
  icon: Icon,
  fields,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
  fields: string[];
}) {
  return (
    <article
      aria-label={title}
      className="min-w-0 rounded-2xl border border-line bg-surface p-4 sm:p-5"
    >
      <span className="mb-4 grid size-12 place-items-center rounded-2xl bg-soft text-link">
        <Icon size={26} strokeWidth={1.5} aria-hidden="true" />
      </span>
      <h3 className="text-base font-bold text-ink">{title}</h3>
      <p className="mt-2 text-sm leading-7 text-muted">{description}</p>
      <ul
        className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4"
        aria-label={`اطلاعات ${title}`}
      >
        {fields.map((field) => (
          <li key={field} className="rounded-lg bg-soft px-3 py-1.5 text-sm text-muted">
            {field}
          </li>
        ))}
      </ul>
    </article>
  );
}
