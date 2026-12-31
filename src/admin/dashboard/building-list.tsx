import { CalendarDays, Building2, UserRound } from "lucide-react";
import { displayDate } from "@/lib/display-date";
import type { AdminBuilding } from "./types";

export function AdminBuildingList({
  items,
  emptyMessage,
  total,
  wide = false,
}: {
  items: AdminBuilding[] | null;
  emptyMessage: string;
  total?: number | null;
  wide?: boolean;
}) {
  if (items === null)
    return (
      <p role="status" className="rounded-xl bg-soft p-4 text-sm leading-7 text-muted">
        اطلاعات این بخش در دسترس نیست.
      </p>
    );
  if (!items.length)
    return (
      <p role="status" className="rounded-xl bg-soft p-5 text-sm leading-7 text-muted">
        {total && total > 0
          ? "جزئیات این موارد در دسترس نیست."
          : total === null
            ? "موردی برای نمایش دریافت نشد."
            : emptyMessage}
      </p>
    );
  return (
    <>
      {total != null && total !== items.length && (
        <p className="mb-3 text-sm text-muted">
          نمایش {items.length.toLocaleString("fa-IR")} مورد از {total.toLocaleString("fa-IR")} مورد
          گزارش‌شده
        </p>
      )}
      <ul className="grid min-w-0 gap-3">
        {items.map((item) => {
          const tone =
            item.status?.code === "pending"
              ? "bg-warning-soft text-warning"
              : item.status?.code === "active"
                ? "bg-success-soft text-success"
                : "bg-soft text-muted";
          return (
            <li
              key={item.id}
              className={`grid min-w-0 gap-3 rounded-xl border border-line bg-surface p-4 ${wide ? "md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto] md:items-center" : ""}`}
            >
              <div className="flex min-w-0 items-start gap-2">
                <Building2 size={19} className="mt-1 shrink-0 text-link" aria-hidden="true" />
                <div className="min-w-0">
                  {item.name && (
                    <h3 className="text-base font-bold text-ink [overflow-wrap:anywhere]">
                      {item.name}
                    </h3>
                  )}
                  {item.managerName && (
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                      <UserRound size={15} className="shrink-0" aria-hidden="true" />
                      <span className="[overflow-wrap:anywhere]">مدیر: {item.managerName}</span>
                    </p>
                  )}
                </div>
              </div>
              {item.createdAt ? (
                <p className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
                  <CalendarDays size={16} aria-hidden="true" /> تاریخ ثبت:{" "}
                  <bdi>{displayDate(item.createdAt)}</bdi>
                </p>
              ) : wide ? (
                <span />
              ) : null}
              {item.status?.label && (
                <span className={`w-fit rounded-lg px-2.5 py-1 text-sm font-medium ${tone}`}>
                  {item.status.label}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
