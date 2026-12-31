import { ArrowLeft, Phone, UserRound } from "lucide-react";
import type { BuildingRequest } from "./types";
import { requestDate } from "./request-date";
function PhoneValue({ value }: { value: string | null }) {
  return value ? (
    <a
      href={/^09\d{9}$/.test(value) ? `tel:${value}` : undefined}
      className="inline-flex min-h-12 items-center gap-2 text-sm font-semibold text-link"
    >
      <Phone size={16} aria-hidden="true" />
      <bdi dir="ltr">{value}</bdi>
    </a>
  ) : null;
}
export function BuildingRequestList({
  items,
  onReview,
}: {
  items: BuildingRequest[];
  onReview: (item: BuildingRequest) => void;
}) {
  const showStatus = items.some((item) => item.status);
  return (
    <>
      <ul className="grid gap-4 xl:hidden">
        {items.map((item) => (
          <li
            key={item.id}
            className="min-w-0 rounded-2xl border border-line bg-surface p-4 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              {item.fullName && (
                <h2 className="flex items-center gap-2 text-base! font-bold">
                  <UserRound size={19} className="shrink-0 text-link" aria-hidden="true" />
                  {item.fullName}
                </h2>
              )}
              {item.status && (
                <span className="rounded-lg bg-info-soft px-2 py-1 text-sm text-link">
                  {item.status}
                </span>
              )}
            </div>
            <PhoneValue value={item.mobile} />
            <dl className="grid gap-3 border-t border-line pt-3">
              {item.building && (
                <div>
                  <dt className="text-sm text-muted">ساختمان</dt>
                  <dd className="mt-1 text-base font-semibold [overflow-wrap:anywhere]">
                    {item.building}
                  </dd>
                </div>
              )}
              {item.position && (
                <div>
                  <dt className="text-sm text-muted">سمت متقاضی</dt>
                  <dd className="mt-1 text-base">{item.position}</dd>
                </div>
              )}
              {item.address && (
                <div>
                  <dt className="text-sm text-muted">نشانی</dt>
                  <dd className="mt-1 text-sm leading-7 [overflow-wrap:anywhere]">
                    {item.address}
                  </dd>
                </div>
              )}
              {requestDate(item.date) && (
                <div>
                  <dt className="text-sm text-muted">تاریخ درخواست</dt>
                  <dd className="mt-1 text-sm">{requestDate(item.date)}</dd>
                </div>
              )}
              {requestDate(item.statusUpdatedAt) && (
                <div>
                  <dt className="text-sm text-muted">آخرین تغییر وضعیت</dt>
                  <dd className="mt-1 text-sm">{requestDate(item.statusUpdatedAt)}</dd>
                </div>
              )}
            </dl>
            <button
              type="button"
              onClick={() => onReview(item)}
              className="mt-4 flex min-h-12 w-full items-center justify-between gap-2 rounded-xl border border-line bg-soft px-4 text-base font-bold text-link"
            >
              بررسی درخواست
              <ArrowLeft size={19} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-hidden rounded-2xl border border-line bg-surface shadow-sm xl:block">
        <table className="w-full table-fixed whitespace-normal! text-start text-sm [&_th]:px-4 [&_th]:py-4 [&_td]:px-4 [&_td]:py-4">
          <caption className="sr-only">فهرست درخواست‌های ثبت ساختمان</caption>
          <thead className="bg-soft text-muted">
            <tr>
              <th scope="col">متقاضی</th>
              <th scope="col">شماره موبایل</th>
              <th scope="col">ساختمان و نشانی</th>
              <th scope="col">سمت متقاضی</th>
              <th scope="col">تاریخ درخواست</th>
              {showStatus && <th scope="col">وضعیت</th>}
              <th scope="col">بررسی</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-t border-line align-top">
                <td className="text-base font-semibold [overflow-wrap:anywhere]">
                  {item.fullName}
                </td>
                <td>
                  <PhoneValue value={item.mobile} />
                </td>
                <td>
                  {item.building && (
                    <p className="font-semibold [overflow-wrap:anywhere]">{item.building}</p>
                  )}
                  {item.address && (
                    <p className="mt-2 text-sm leading-7 text-muted [overflow-wrap:anywhere]">
                      {item.address}
                    </p>
                  )}
                </td>
                <td className="[overflow-wrap:anywhere]">{item.position}</td>
                <td className="text-sm leading-7">{requestDate(item.date)}</td>
                {showStatus && (
                  <td>
                    {item.status && (
                      <span className="inline-block rounded-lg bg-info-soft px-2 py-1 text-sm text-link">
                        {item.status}
                      </span>
                    )}
                    {requestDate(item.statusUpdatedAt) && (
                      <p className="mt-2 text-sm text-muted">
                        آخرین تغییر: {requestDate(item.statusUpdatedAt)}
                      </p>
                    )}
                  </td>
                )}
                <td>
                  <button
                    type="button"
                    onClick={() => onReview(item)}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line bg-soft px-3 text-sm font-bold text-link"
                  >
                    بررسی
                    <ArrowLeft size={17} aria-hidden="true" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
