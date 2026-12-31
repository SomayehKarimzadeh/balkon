import Link from "next/link";
import { ArrowLeft, Building2 } from "lucide-react";
import { adminRoutes } from "../routes";
import { BuildingStatus } from "./building-status";
import type { BuildingRecord } from "./types";
export function BuildingList({ items }: { items: BuildingRecord[] }) {
  return (
    <>
      <ul className="grid min-w-0 gap-4 xl:hidden">
        {items.map((item) => (
          <li
            key={item.id}
            className="min-w-0 rounded-2xl border border-line bg-surface p-4 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h2 className="flex min-w-0 items-start gap-2 text-lg! font-bold [overflow-wrap:anywhere]">
                <Building2 size={22} className="mt-1 shrink-0 text-link" aria-hidden="true" />
                {item.name}
              </h2>
              <BuildingStatus status={item.status} label={item.statusLabel} />
            </div>
            {item.code && (
              <p className="mt-2 text-sm text-muted">
                <bdi dir="ltr">{item.code}</bdi>
              </p>
            )}
            {(item.city || item.address) && (
              <p className="mt-3 text-sm leading-8 text-muted [overflow-wrap:anywhere]">
                {[item.city, item.address].filter(Boolean).join("، ")}
              </p>
            )}
            <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-line pt-4">
              {(
                [
                  ["واحد", item.counts.units],
                  ["بلوک", item.counts.blocks],
                  ["عضویت", item.counts.memberships],
                ] as const
              )
                .filter(([, value]) => value !== null)
                .map(([label, value]) => (
                  <div key={label} className="rounded-xl bg-soft p-2 text-center">
                    <dt className="text-sm text-muted">{label}</dt>
                    <dd className="mt-1 text-lg font-bold">{value!.toLocaleString("fa-IR")}</dd>
                  </div>
                ))}
            </dl>
            <Link
              href={adminRoutes.building(item.id)}
              className="mt-4 flex min-h-12 items-center justify-between gap-3 rounded-xl border border-line px-4 text-base font-bold text-link"
            >
              مشاهده و مدیریت
              <ArrowLeft size={18} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-hidden rounded-2xl border border-line bg-surface shadow-sm xl:block">
        <table className="w-full table-fixed whitespace-normal! text-start text-sm [&_td]:px-3 [&_td]:py-4 [&_th]:px-3 [&_th]:py-4">
          <caption className="sr-only">ساختمان‌های این صفحه</caption>
          <thead className="bg-soft text-muted">
            <tr>
              {["ساختمان", "وضعیت", "شهر", "واحدها", "بلوک‌ها", "عضویت‌ها", "مدیریت"].map(
                (label) => (
                  <th scope="col" key={label}>
                    {label}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-t border-line align-top">
                <td className="[overflow-wrap:anywhere]">
                  <strong className="text-base">{item.name}</strong>
                  {item.code && (
                    <p className="mt-2 text-sm text-muted">
                      <bdi dir="ltr">{item.code}</bdi>
                    </p>
                  )}
                </td>
                <td>
                  <BuildingStatus status={item.status} label={item.statusLabel} />
                </td>
                <td className="[overflow-wrap:anywhere]">{item.city}</td>
                {[item.counts.units, item.counts.blocks, item.counts.memberships].map(
                  (value, index) => (
                    <td key={index} className="text-base font-semibold">
                      {value?.toLocaleString("fa-IR")}
                    </td>
                  ),
                )}
                <td>
                  <Link
                    href={adminRoutes.building(item.id)}
                    className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-line bg-soft px-3 text-sm font-bold text-link"
                  >
                    مشاهده
                    <ArrowLeft size={17} aria-hidden="true" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
