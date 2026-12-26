"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

function amount(value: unknown) {
  return typeof value === "string" && /^-?\d+$/.test(value)
    ? BigInt(value).toLocaleString("fa-IR")
    : "—";
}
function count(value: unknown) {
  return typeof value === "number" && Number.isSafeInteger(value)
    ? value.toLocaleString("fa-IR")
    : "—";
}
async function report(query: string, signal: AbortSignal) {
  const response = await fetch("/api/finance/dashboard/summary?" + query, {
    signal,
    cache: "no-store",
  });
  const d = await response.json();
  if (!response.ok)
    throw new Error(
      response.status === 422 || response.status === 403 || response.status === 401
        ? d.message
        : "گزارش مالی دریافت نشد.",
    );
  if (!d?.period?.toDate || !d.asOfDate) throw new Error("گزارش مالی کامل نیست.");
  const s = d.summary,
    b = d.balances,
    c = s?.charges;
  return {
    accountsQuery:
      b == null
        ? null
        : new URLSearchParams({
            contextCode: new URLSearchParams(query).get("contextCode")!,
            toDate: d.period.toDate,
            ...(d.period.fromDate ? { fromDate: d.period.fromDate } : {}),
          }).toString(),
    asOf: String(d.asOfDate),
    range:
      d.period.fromDate == null
        ? "از ابتدا تا " + d.period.toDate
        : d.period.fromDate + " — " + d.period.toDate,
    totals: [
      ["موجودی کل", b ? amount(b.totalBalanceAmount) : "امکان‌پذیر نیست"],
      ["بدهی واحدها", s ? amount(s.totalDebtAmount) : "امکان‌پذیر نیست"],
    ],
    groups: [
      {
        title: "ماندهٔ صندوق و بانک",
        note: "تعهد چک از موجودی واقعی کم نشده است. ماندهٔ پس از چک‌ها سقف پرداخت امروز نیست.",
        rows: b && [
          ["صندوق", amount(b?.cashBalanceAmount)],
          ["بانک", amount(b?.bankBalanceAmount)],
          ["تعهد چک‌ها", amount(b?.reservedChequeAmount)],
          ["مانده پس از چک‌ها", amount(b?.balanceAfterChequeCommitmentsAmount)],
        ],
      },
      {
        title: "وضعیت واحدها در پایان بازه",
        rows: s && [
          ["تعداد واحدها", count(s.unitsCount)],
          ["واحدهای بدهکار", count(s.debtorUnitsCount)],
          ["بدهی مالکان", amount(s.ownerDebtAmount)],
          ["بدهی مستأجران", amount(s.tenantDebtAmount)],
          ["واحدهای دارای معوقه", count(s.overdueUnitsCount)],
          ["مبلغ معوق", amount(s.totalOverdueAmount)],
          ["واحدهای بستانکار", count(s.unitsWithCreditCount)],
          ["بستانکاری", amount(s.totalCreditAmount)],
          ["تعداد مغایرت‌ها", count(s.inconsistentDueCount)],
        ],
      },
      {
        title: "گردش واحدها و شارژ دوره",
        rows: s && [
          ["ورودی دوره", amount(s.period?.inflowAmount)],
          ["خروجی دوره", amount(s.period?.outflowAmount)],
          ["تعداد شارژ صادرشده", count(c?.issuedCount)],
          ["مبلغ صادرشده", amount(c?.issuedAmount)],
          ["تعداد تسویه کامل", count(c?.fullyPaidCount)],
          ["مبلغ وصول‌شده", amount(c?.collectedAmount)],
        ],
      },
      {
        title: "گردش بانک و صندوق در دوره",
        note: "فقط اسناد قطعی، بدون افتتاحیه و انتقال بین حساب‌ها",
        rows: d.cashFlow && [
          ["ورودی", amount(d.cashFlow?.inflowAmount)],
          ["خروجی", amount(d.cashFlow?.outflowAmount)],
        ],
      },
    ],
  };
}
export function FinanceSummary({ contextCode }: { contextCode: string }) {
  const [range, setRange] = useState("");
  const query = new URLSearchParams({ contextCode }).toString() + "&" + range;
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ["finance-summary", query],
    queryFn: ({ signal }) => report(query, signal),
    retry: false,
    gcTime: 0,
  });
  return (
    <section
      aria-label="خلاصه مالی"
      className="min-w-0 rounded-2xl border border-teal-200 bg-white p-3 text-sm text-brand"
    >
      <div className="flex flex-wrap items-center justify-between gap-1">
        <h2 className="font-bold">خلاصه مالی · ریال</h2>
        {data && !error && (
          <span className="text-xs text-muted">
            تا <bdi>{data.asOf}</bdi>
          </span>
        )}
      </div>
      {isFetching && <p role="status">در حال دریافت گزارش…</p>}
      {error && (
        <p role="alert">
          {error.message}{" "}
          <button className="min-h-11 underline" onClick={() => refetch()}>
            تلاش دوباره
          </button>
        </p>
      )}
      {data && !error && (
        <dl className="my-2 grid grid-cols-2 gap-2">
          {data.totals.map(([key, value]) => (
            <div key={key} className="rounded-xl bg-teal-50 p-2">
              <dt className="text-xs">{key}</dt>
              <dd dir="auto" className="text-right font-bold [overflow-wrap:anywhere]">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      )}
      <details>
        <summary className="cursor-pointer py-2 font-semibold">بازه و جزئیات گزارش</summary>
        <p className="text-xs leading-6">
          تاریخ پایان مبنای مانده و بدهی است. تاریخ شروع فقط گردش دوره و شارژهای صادرشده را محدود
          می‌کند.
        </p>
        <form
          className="my-2 grid grid-cols-2 items-end gap-2 sm:grid-cols-3"
          onSubmit={(e) => {
            e.preventDefault();
            const params = new URLSearchParams();
            new FormData(e.currentTarget).forEach((v, k) => {
              if (v) params.set(k, String(v));
            });
            if (range === params.toString()) void refetch();
            else setRange(params.toString());
          }}
        >
          {["fromDate", "toDate"].map((key, i) => (
            <label className="min-w-0 text-xs" key={key}>
              {i ? "پایان" : "شروع"} (میلادی)
              <input
                type="date"
                name={key}
                dir="ltr"
                className="block min-h-11 w-full min-w-0 rounded-xl border border-slate-200 px-1"
              />
            </label>
          ))}
          <button
            disabled={isFetching}
            className="col-span-2 min-h-11 rounded-xl bg-brand text-white sm:col-span-1"
          >
            نمایش گزارش
          </button>
        </form>
        {data && !error && (
          <>
            <p className="text-xs">
              دورهٔ گزارش <bdi dir="auto">{data.range}</bdi>
            </p>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              {data.groups.map((group) => (
                <div key={group.title}>
                  <h3 className="my-2 font-bold">{group.title}</h3>
                  {group.rows ? (
                    <>
                      {" "}
                      <dl>
                        {group.rows.map(([label, value]: string[]) => (
                          <div
                            key={label}
                            className="flex flex-wrap justify-between gap-1 border-t border-slate-100 py-1"
                          >
                            <dt>{label}</dt>
                            <dd dir="ltr" className="font-semibold [overflow-wrap:anywhere]">
                              {value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                      {group.note && (
                        <p className="mt-1 text-xs leading-5 text-muted">{group.note}</p>
                      )}
                    </>
                  ) : (
                    <p className="text-xs text-muted">امکان‌پذیر نیست</p>
                  )}
                </div>
              ))}
            </div>
            {data.accountsQuery && (
              <AccountBalances key={data.accountsQuery} query={data.accountsQuery} />
            )}
          </>
        )}
      </details>
    </section>
  );
}

type AccountRow = Record<string, unknown>;
function AccountBalances({ query }: { query: string }) {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState("");
  const [page, setPage] = useState(1);
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ["account-balances", query, type, page],
    enabled: open,
    retry: false,
    gcTime: 0,
    queryFn: async ({ signal }) => {
      const params = new URLSearchParams(query);
      if (type) params.set("accountType", type);
      params.set("page", String(page));
      const res = await fetch("/api/finance/reports/accounts/balances?" + params, {
        signal,
        cache: "no-store",
      });
      if (!res.ok)
        throw Error(
          res.status === 403 ? "دسترسی به گردش حساب‌ها فعال نیست." : "گزارش حساب‌ها دریافت نشد.",
        );
      return (await res.json()) as {
        summary: AccountRow;
        accounts: AccountRow[];
        fromDate: string | null;
        toDate: string;
        pagination: { page: number; lastPage: number };
      };
    },
  });
  function amounts(row: AccountRow, total = false) {
    const fields = [
      ["ابتدای دوره", "openingBalance"],
      ["ورودی", "totalIncoming"],
      ["خروجی", "totalOutgoing"],
      ["پایان دوره", "closingBalance"],
    ];
    if (total) fields.push(["پس از تعهد چک‌ها", "balanceAfterChequeCommitments"]);
    return (
      <dl className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-between">
        {fields.map(([label, key]) => (
          <div key={key} className="min-w-0">
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="font-semibold [overflow-wrap:anywhere]">
              <bdi dir="ltr">{amount(row[key])}</bdi>
            </dd>
          </div>
        ))}
      </dl>
    );
  }
  const btn =
    "min-h-11 rounded-xl border border-slate-200 px-3 text-xs! disabled:opacity-50 aria-pressed:bg-brand aria-pressed:text-white";
  return (
    <section aria-label="گردش حساب‌ها" className="mt-3 border-t border-slate-200 pt-2">
      <button
        className="min-h-11 w-full rounded-xl bg-blue-50 font-bold text-brand"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? "بستن جزئیات حساب‌ها" : "مشاهدهٔ گردش حساب‌ها"}
      </button>
      {open && (
        <>
          <div className="my-2 flex gap-2">
            {[
              ["", "همه"],
              ["bank", "بانک"],
              ["cash", "صندوق"],
            ].map(([key, title]) => (
              <button
                key={key}
                className={btn + " flex-1"}
                aria-pressed={type === key}
                onClick={() => {
                  setType(key);
                  setPage(1);
                }}
              >
                {title}
              </button>
            ))}
          </div>
          <p className="text-xs leading-6 text-muted">
            انتقال داخلی هم در خروجی حساب مبدأ و هم در ورودی حساب مقصد محاسبه می‌شود.
          </p>
          {isFetching && <p role="status">در حال دریافت حساب‌ها…</p>}
          {error && (
            <p role="alert">
              {error.message}{" "}
              <button className={btn} onClick={() => refetch()}>
                تلاش دوباره
              </button>
            </p>
          )}
          {data && !error && (
            <>
              <div className="my-2 rounded-xl bg-teal-50 p-3">
                <h3 className="mb-2 font-bold">
                  جمع {count(data.summary.accountCount)} حساب · ریال
                </h3>
                <p className="mb-2 text-xs">
                  {data.fromDate ? <bdi>{data.fromDate}</bdi> : "از ابتدا"} تا{" "}
                  <bdi>{data.toDate}</bdi>
                </p>
                {amounts(data.summary, true)}
              </div>
              {!data.accounts.length && (
                <p className="py-3 text-center">حسابی با این شرایط پیدا نشد.</p>
              )}
              <div className="max-h-80 overflow-y-auto" key={page + type}>
                {data.accounts.map((row, i) => {
                  const title = row.accountName ?? row.name ?? row.title;
                  return (
                    <article key={i} className="border-b border-slate-100 py-3">
                      <h4 className="mb-2 font-bold [overflow-wrap:anywhere]">
                        {typeof title === "string" && title
                          ? title
                          : "حساب " + count((page - 1) * 20 + i + 1)}
                      </h4>
                      {amounts(row)}
                    </article>
                  );
                })}
              </div>
              {data.pagination.lastPage > 1 && (
                <div className="mt-2 flex items-center justify-between">
                  <button
                    className={btn}
                    disabled={data.pagination.page <= 1}
                    onClick={() => setPage(data.pagination.page - 1)}
                  >
                    قبلی
                  </button>
                  <span>
                    صفحهٔ {count(data.pagination.page)} از {count(data.pagination.lastPage)}
                  </span>
                  <button
                    className={btn}
                    disabled={data.pagination.page >= data.pagination.lastPage}
                    onClick={() => setPage(data.pagination.page + 1)}
                  >
                    بعدی
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
