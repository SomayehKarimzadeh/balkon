"use client";
import { useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowDownLeft,
  ArrowUpRight,
  BadgeDollarSign,
  Building2,
  CircleHelp,
  ChevronDown,
  Landmark,
  ReceiptText,
  Wallet,
} from "lucide-react";
import { displayDate } from "@/lib/display-date";
import { amountText, countText, integerAmount } from "@/lib/dashboard-metrics";
import { ChequeFollowUp, TopChargeDebtors } from "../reports/live-reports";
const countLabels = new Set([
  "تعداد واحدها",
  "واحدهای بدهکار",
  "واحدهای دارای معوقه",
  "واحدهای بستانکار",
  "تعداد مغایرت‌ها",
  "تعداد شارژ صادرشده",
  "تعداد تسویه کامل",
]);
const groupIcons = [Landmark, Building2, ReceiptText, ArrowDownLeft];
const groupTones = ["blue", "amber", "violet", "green"];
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
function visibleRows(items: [string, string | null][]): [string, string][] {
  return items.filter((item): item is [string, string] => item[1] !== null);
}
export async function loadFinanceSummary(query: string, signal: AbortSignal) {
  const response = await fetch("/api/finance/dashboard/summary?" + query, {
    signal,
    cache: "no-store",
  });
  const d = await response.json();
  if (!response.ok)
    throw new Error(
      [422, 403, 401].includes(response.status) ? d.message : "گزارش مالی دریافت نشد.",
    );
  if (!d?.period?.toDate || !d.asOfDate) throw new Error("گزارش مالی کامل نیست.");
  const s = d.summary,
    b = d.balances,
    c = s?.charges;
  const incoming = integerAmount(d.cashFlow?.inflowAmount),
    outgoing = integerAmount(d.cashFlow?.outflowAmount);
  const net = incoming !== null && outgoing !== null ? incoming - outgoing : null;
  const after = amountText(b?.balanceAfterChequeCommitmentsAmount),
    total = amountText(b?.totalBalanceAmount);
  const reserved = integerAmount(b?.reservedChequeAmount);
  const issuedAmount = integerAmount(c?.issuedAmount);
  const collectedAmount = integerAmount(c?.collectedAmount);
  const largestFlow =
    incoming !== null && outgoing !== null ? (incoming > outgoing ? incoming : outgoing) : null;
  return {
    chart: {
      isCashFlowEmpty: incoming === BigInt(0) && outgoing === BigInt(0),
      hasIssuedCharges: issuedAmount === null ? null : issuedAmount > BigInt(0),
      collectionRate:
        issuedAmount !== null &&
        issuedAmount > BigInt(0) &&
        collectedAmount !== null &&
        collectedAmount >= BigInt(0)
          ? Number((collectedAmount * BigInt(10000)) / issuedAmount) / 100
          : null,
      incomingPercent:
        largestFlow !== null &&
        largestFlow > BigInt(0) &&
        incoming !== null &&
        incoming >= BigInt(0)
          ? Number((incoming * BigInt(100)) / largestFlow)
          : 0,
      outgoingPercent:
        largestFlow !== null &&
        largestFlow > BigInt(0) &&
        outgoing !== null &&
        outgoing >= BigInt(0)
          ? Number((outgoing * BigInt(100)) / largestFlow)
          : 0,
    },
    dashboard: {
      debt: {
        overdue: amountText(s?.totalOverdueAmount),
        total: amountText(s?.totalDebtAmount),
        overdueUnits: countText(s?.overdueUnitsCount),
        debtorUnits: countText(s?.debtorUnitsCount),
      },
      charges: {
        collected: amountText(c?.collectedAmount),
        issued: amountText(c?.issuedAmount),
        fullyPaid: countText(c?.fullyPaidCount),
        count: countText(c?.issuedCount),
      },
      flow: {
        incoming: amountText(d.cashFlow?.inflowAmount),
        outgoing: amountText(d.cashFlow?.outflowAmount),
        net: net !== null ? (net > BigInt(0) ? "+" : "") + net.toLocaleString("fa-IR") : null,
        sign: net === null ? null : net < BigInt(0) ? -1 : net > BigInt(0) ? 1 : 0,
      },
    },
    accountsQuery:
      b == null
        ? null
        : new URLSearchParams({
            contextCode: new URLSearchParams(query).get("contextCode")!,
            toDate: d.period.toDate,
            ...(d.period.fromDate ? { fromDate: d.period.fromDate } : {}),
          }).toString(),
    asOf: String(d.asOfDate),
    toDate: String(d.period.toDate),
    cashBalance: amountText(b?.cashBalanceAmount),
    bankBalance: amountText(b?.bankBalanceAmount),
    totalBalance: total,
    balanceAfterCommitments: after,
    reservedChequeTotal: amountText(b?.reservedChequeAmount),
    reservedCheques:
      reserved !== null && reserved > BigInt(0) ? reserved.toLocaleString("fa-IR") : null,
    checkedAt:
      typeof d.checkedAt === "string" && Number.isFinite(Date.parse(d.checkedAt))
        ? d.checkedAt
        : null,
    range:
      d.period.fromDate == null
        ? "از ابتدا تا " + displayDate(d.period.toDate)
        : displayDate(d.period.fromDate) + " تا " + displayDate(d.period.toDate),
    totals: visibleRows([
      [after !== null ? "مانده پس از تعهد چک‌ها" : "موجودی کل", after ?? total],
      ["بدهی واحدها", amountText(s?.totalDebtAmount)],
      ["مبلغ معوق", amountText(s?.totalOverdueAmount)],
      ["شارژ وصول‌شده", amountText(c?.collectedAmount)],
    ]),
    groups: [
      {
        title: "ماندهٔ صندوق و بانک",
        note: "مانده پس از تعهد چک‌ها مستقیماً از سرور گرفته شده؛ مبلغ چک‌ها دوباره از آن کم نمی‌شود. این عدد سقف قطعی پرداخت امروز نیست.",
        rows: visibleRows([
          ["موجودی کل بانک و صندوق", total],
          ["صندوق", amountText(b?.cashBalanceAmount)],
          ["بانک", amountText(b?.bankBalanceAmount)],
          [
            "مبلغ رزروشده برای چک‌ها",
            reserved !== null && reserved > BigInt(0) ? reserved.toLocaleString("fa-IR") : null,
          ],
          ["مانده پس از تعهد چک‌ها", after],
        ]),
      },
      {
        title: "وضعیت واحدها در پایان بازه",
        note: "مبلغ معوق جزئی از کل بدهی واحدهاست؛ این دو مبلغ با هم جمع نمی‌شوند.",
        rows: visibleRows([
          ["تعداد واحدها", countText(s?.unitsCount)],
          ["واحدهای بدهکار", countText(s?.debtorUnitsCount)],
          ["بدهی مالکان", amountText(s?.ownerDebtAmount)],
          ["بدهی مستأجران", amountText(s?.tenantDebtAmount)],
          ["واحدهای دارای معوقه", countText(s?.overdueUnitsCount)],
          ["مبلغ معوق", amountText(s?.totalOverdueAmount)],
          ["واحدهای بستانکار", countText(s?.unitsWithCreditCount)],
          ["بستانکاری", amountText(s?.totalCreditAmount)],
          ["تعداد مغایرت‌ها", countText(s?.inconsistentDueCount)],
        ]),
      },
      {
        title: "گردش واحدها و شارژ دوره",
        note: "وصولی مربوط به شارژهای صادرشده در بازه گزارش است.",
        rows: visibleRows([
          ["ورودی دوره", amountText(s?.period?.inflowAmount)],
          ["خروجی دوره", amountText(s?.period?.outflowAmount)],
          ["تعداد شارژ صادرشده", countText(c?.issuedCount)],
          ["مبلغ صادرشده", amountText(c?.issuedAmount)],
          ["تعداد تسویه کامل", countText(c?.fullyPaidCount)],
          ["مبلغ وصول‌شده", amountText(c?.collectedAmount)],
        ]),
      },
      {
        title: "گردش بانک و صندوق در دوره",
        note: "خالص گردش پول سود ساختمان نیست. فقط اسناد قطعی، بدون افتتاحیه و انتقال بین حساب‌ها محاسبه می‌شوند.",
        rows: visibleRows([
          [
            "خالص گردش پول",
            net !== null ? (net > BigInt(0) ? "+" : "") + net.toLocaleString("fa-IR") : null,
          ],
          ["ورودی", amountText(d.cashFlow?.inflowAmount)],
          ["خروجی", amountText(d.cashFlow?.outflowAmount)],
        ]),
      },
    ].filter((group) => group.rows.length > 0),
  };
}
export function FinanceBalanceNumbers({ contextCode }: { contextCode: string }) {
  const query = new URLSearchParams({ contextCode }).toString() + "&";
  const { data, error, isPending } = useQuery({
    queryKey: ["finance-summary", query],
    queryFn: ({ signal }) => loadFinanceSummary(query, signal),
    retry: false,
    gcTime: 0,
  });
  return (
    <span className="relative grid gap-3 w-full max-w-[70%] max-[480px]:max-w-[76%]">
      <span className="flex items-center gap-2 text-[color:#e4effa] text-[17px]">
        <Wallet size={18} className="text-amber-300" aria-hidden="true" />
        {data?.balanceAfterCommitments != null ? "مانده پس از تعهد چک‌ها" : "موجودی کل"}
        <ArrowDownLeft size={17} aria-hidden="true" />
      </span>
      {isPending ? (
        <span role="status">در حال دریافت موجودی…</span>
      ) : error ? (
        <span role="status">موجودی دریافت نشد؛ برای بررسی وارد امور مالی شوید.</span>
      ) : (
        data && (
          <>
            <strong className="text-[clamp(30px,_3vw,_40px)] font-extrabold leading-[1.5] tabular-nums [overflow-wrap:anywhere] [&_small]:inline-block [&_small]:text-[16px] [&_small]:font-medium [&_small]:ms-2 max-[480px]:text-[30px]">
              <bdi>{data.balanceAfterCommitments ?? data.totalBalance}</bdi>
              {(data.balanceAfterCommitments ?? data.totalBalance) != null && <small>ریال</small>}
            </strong>
            <span className="flex flex-wrap gap-x-[18px] gap-y-[6px] text-[color:#e4effa] text-[15px] leading-[1.9]">
              {data.bankBalance !== null && (
                <span>
                  بانک: <bdi>{data.bankBalance}</bdi>
                </span>
              )}
              {data.cashBalance !== null && (
                <span>
                  صندوق: <bdi>{data.cashBalance}</bdi> ریال
                </span>
              )}
            </span>
            {data.balanceAfterCommitments !== null && data.totalBalance !== null && (
              <span className="flex flex-wrap gap-x-[18px] gap-y-[6px] text-[color:#e4effa] text-[15px] leading-[1.9]">
                موجودی قبل از تعهدات: <bdi>{data.totalBalance}</bdi> ریال
              </span>
            )}
            {data.reservedCheques !== null && (
              <span className="flex flex-wrap gap-x-[18px] gap-y-[6px] text-[color:#e4effa] text-[15px] leading-[1.9]">
                رزروشده برای چک‌ها: <bdi>{data.reservedCheques}</bdi> ریال
              </span>
            )}
          </>
        )
      )}
      <span className="flex items-center gap-2 mt-[6px] text-[15px] font-semibold">
        مشاهده امور مالی <ArrowDownLeft size={17} aria-hidden="true" />
      </span>
    </span>
  );
}
export function FinanceSummary({
  contextCode,
  compact = false,
  canViewCheques = true,
}: {
  contextCode: string;
  compact?: boolean;
  canViewCheques?: boolean;
}) {
  const [range, setRange] = useState("");
  const [expanded, setExpanded] = useState(false);
  const detailsId = useId();
  const query = new URLSearchParams({ contextCode }).toString() + "&" + range;
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ["finance-summary", query],
    queryFn: ({ signal }) => loadFinanceSummary(query, signal),
    retry: false,
    gcTime: 0,
  });
  return (
    <section
      aria-label="خلاصه مالی"
      className={`${compact ? "[&_.ui-building-overview-financeGrid]:grid-cols-[repeat(2,_minmax(0,_1fr))] max-[480px]:[&_.ui-building-overview-financeGrid]:grid-cols-[minmax(0,_1fr)]" : ""} min-w-0 space-y-3 text-sm text-brand`}
    >
      <div className="flex flex-wrap items-center justify-between gap-1">
        <h2 className="font-bold">خلاصه مالی · ریال</h2>
        {data && !error && (
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
            <span>
              تا تاریخ <time dateTime={data.asOf}>{displayDate(data.asOf)}</time>
            </span>
            {data.checkedAt && (
              <span>
                آخرین بررسی:{" "}
                <time dateTime={data.checkedAt}>
                  {new Date(data.checkedAt).toLocaleString("fa-IR", {
                    timeZone: "Asia/Tehran",
                    dateStyle: "short",
                    timeStyle: "short",
                  })}
                </time>
              </span>
            )}
          </div>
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
        <dl className="ui-building-overview-financeGrid grid grid-cols-[repeat(2,_minmax(0,_1fr))] gap-3 [&_.ui-building-overview-card]:[grid-column:auto] min-[1024px]:grid-cols-[repeat(4,_minmax(0,_1fr))] max-[480px]:gap-[10px] max-[480px]:grid-cols-[minmax(0,_1fr)]">
          {data.totals.map(([key, value], index) => (
            <div
              key={key}
              className="ui-building-overview-card [&.ui-building-overview-financeTotal]:[grid-column:auto] [--stat-color:#326bc0] [--stat-soft:#edf4ff] flex flex-col justify-between gap-4 min-w-0 min-h-[148px] p-[18px] [border:1px_solid_#e1e8f1] rounded-[18px] [background:linear-gradient(145deg,_#fff_65%,_#f8fafd)] [box-shadow:0_3px_12px_#16365304] [&[data-tone=green]]:[--stat-color:#18866b] [&[data-tone=green]]:[--stat-soft:#eaf7f2] [&[data-tone=violet]]:[--stat-color:#7a60b4] [&[data-tone=violet]]:[--stat-soft:#f3effa] [&[data-tone=amber]]:[--stat-color:#a76c19] [&[data-tone=amber]]:[--stat-soft:#fff6e6] min-[768px]:[grid-column:span_3] max-[480px]:p-[14px] max-[480px]:min-h-[124px] ui-building-overview-financeTotal"
              data-tone={index === 0 || index === 3 ? "green" : "amber"}
            >
              <dt className="ui-building-overview-label flex items-center gap-[10px] text-[color:#42586f] text-[16px] leading-[1.8] max-[480px]:flex-wrap max-[480px]:gap-2 max-[480px]:text-[15px]">
                <span className="grid place-items-center w-[36px] h-[36px] shrink-0 [border:1px_solid_color-mix(in_srgb,_var(--stat-color)_9%,_transparent)] rounded-[12px] text-[color:var(--stat-color)] [background:var(--stat-soft)]">
                  {index === 1 || index === 2 ? (
                    <BadgeDollarSign size={19} aria-hidden="true" />
                  ) : (
                    <Wallet size={19} aria-hidden="true" />
                  )}
                </span>
                {key}
              </dt>
              <dd className="flex flex-wrap [align-items:baseline] gap-[7px] text-[color:#193c5b] text-[28px] font-extrabold leading-[1.5] tabular-nums m-0 [&_bdi]:min-w-0 [&_bdi]:[overflow-wrap:anywhere] max-[480px]:text-[26px]">
                <bdi>{value}</bdi>
                <span className="text-[14px] font-normal text-[color:#4b5e73]">ریال</span>
              </dd>
            </div>
          ))}
        </dl>
      )}
      {data && !error && data.reservedCheques !== null && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-950">
          <span>مبلغ رزروشده برای چک‌ها</span>
          <strong className="text-xl">
            <bdi>{data.reservedCheques}</bdi> ریال
          </strong>
          <p className="w-full text-sm leading-7">
            این تعهد در مانده پس از چک‌ها محاسبه شده است؛ دوباره از آن کم نکنید.
          </p>
        </div>
      )}
      <button
        type="button"
        className="flex items-center justify-center gap-3 min-h-[52px] w-full py-3 px-5 [border:1px_solid_#aebed0] rounded-[12px] bg-white text-[color:#123b63] text-[16px] font-bold cursor-pointer [&:hover]:[background:#edf4ff]"
        aria-expanded={expanded}
        aria-controls={detailsId}
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? "بستن جزئیات مالی" : "مشاهده جزئیات مالی"}
        <ChevronDown size={20} aria-hidden="true" className={expanded ? "rotate-180" : undefined} />
      </button>
      <div id={detailsId} hidden={!expanded} className="space-y-5">
        {data && !error && (
          <div className="space-y-5">
            <p className="text-xs text-muted">
              دوره گزارش: <bdi>{data.range}</bdi>
            </p>
            {data.groups.map((group, index) => {
              const Icon = groupIcons[index];
              return (
                <section key={group.title} aria-label={group.title}>
                  <h3 className="mb-3 text-xs font-semibold text-muted">{group.title}</h3>
                  {group.rows ? (
                    <dl className="ui-building-overview-financeGrid grid grid-cols-[repeat(2,_minmax(0,_1fr))] gap-3 [&_.ui-building-overview-card]:[grid-column:auto] min-[1024px]:grid-cols-[repeat(4,_minmax(0,_1fr))] max-[480px]:gap-[10px] max-[480px]:grid-cols-[minmax(0,_1fr)]">
                      {group.rows.map(([label, value]: string[]) => {
                        const RowIcon = label.includes("خروجی") ? ArrowUpRight : Icon;
                        return (
                          <div
                            key={label}
                            className="ui-building-overview-card [&.ui-building-overview-financeTotal]:[grid-column:auto] [--stat-color:#326bc0] [--stat-soft:#edf4ff] flex flex-col justify-between gap-4 min-w-0 min-h-[148px] p-[18px] [border:1px_solid_#e1e8f1] rounded-[18px] [background:linear-gradient(145deg,_#fff_65%,_#f8fafd)] [box-shadow:0_3px_12px_#16365304] [&[data-tone=green]]:[--stat-color:#18866b] [&[data-tone=green]]:[--stat-soft:#eaf7f2] [&[data-tone=violet]]:[--stat-color:#7a60b4] [&[data-tone=violet]]:[--stat-soft:#f3effa] [&[data-tone=amber]]:[--stat-color:#a76c19] [&[data-tone=amber]]:[--stat-soft:#fff6e6] min-[768px]:[grid-column:span_3] max-[480px]:p-[14px] max-[480px]:min-h-[124px]"
                            data-tone={groupTones[index]}
                          >
                            <dt className="ui-building-overview-label flex items-center gap-[10px] text-[color:#42586f] text-[16px] leading-[1.8] max-[480px]:flex-wrap max-[480px]:gap-2 max-[480px]:text-[15px]">
                              <span className="grid place-items-center w-[36px] h-[36px] shrink-0 [border:1px_solid_color-mix(in_srgb,_var(--stat-color)_9%,_transparent)] rounded-[12px] text-[color:var(--stat-color)] [background:var(--stat-soft)]">
                                <RowIcon size={19} strokeWidth={1.7} aria-hidden="true" />
                              </span>
                              {label}
                            </dt>
                            <dd className="flex flex-wrap [align-items:baseline] gap-[7px] text-[color:#193c5b] text-[28px] font-extrabold leading-[1.5] tabular-nums m-0 [&_bdi]:min-w-0 [&_bdi]:[overflow-wrap:anywhere] max-[480px]:text-[26px]">
                              <bdi>{value}</bdi>
                              {!countLabels.has(label) && (
                                <span className="text-[14px] font-normal text-[color:#4b5e73]">
                                  ریال
                                </span>
                              )}
                            </dd>
                          </div>
                        );
                      })}
                    </dl>
                  ) : (
                    <p className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-muted">
                      امکان‌پذیر نیست
                    </p>
                  )}
                  {group.note && (
                    <p className="flex items-start gap-[7px] text-[color:#4b5e73] text-[14px] leading-[1.9] px-[3px] [&_svg]:shrink-0 [&_svg]:mt-[3px] mt-2">
                      <CircleHelp size={14} aria-hidden="true" />
                      <span>{group.note}</span>
                    </p>
                  )}
                </section>
              );
            })}
          </div>
        )}
        <section aria-label="تنظیم بازه گزارش">
          <h3 className="mb-3 font-semibold">تغییر بازه و گردش حساب‌ها</h3>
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
              {data.accountsQuery && (
                <AccountBalances key={data.accountsQuery} query={data.accountsQuery} />
              )}
            </>
          )}
        </section>
      </div>
      {data && !error && <TopChargeDebtors contextCode={contextCode} toDate={data.toDate} />}
      {canViewCheques && <ChequeFollowUp contextCode={contextCode} />}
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
        pagination: {
          page: number;
          lastPage: number;
        };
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
