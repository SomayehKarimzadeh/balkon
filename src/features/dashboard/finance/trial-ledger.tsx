import type { PanelAccess } from "../shell/panel-access";
import { useState } from "react";
import { normalizeDigits } from "@/features/auth/shared/validation";
import { units, formatNumber as fa, debtors } from "../demo/demo-data";
import { ArrowDownLeft, ArrowUpRight, ReceiptText } from "lucide-react";
import { Modal } from "../shared/modal";
export type Movement = {
  title: string;
  delta: number;
};
const input = "min-h-11 w-full min-w-0 rounded-xl border border-slate-300 px-3 text-base!";
const action = "min-h-11 rounded-xl bg-brand px-3 text-sm! font-bold! text-white";
function parseAmount(value: string) {
  const text = normalizeDigits(value.trim());
  if (!/^(?:[0-9]+|[0-9]{1,3}(?:[,٬][0-9]{3})+)$/.test(text)) return 0;
  const raw = text.replace(/[,٬]/g, "");
  return /^[0-9]{1,12}$/.test(raw) ? Number(raw) : 0;
}
export function ChargePreview({
  expanded = false,
  advanced,
}: {
  expanded?: boolean;
  advanced: boolean;
}) {
  const [raw, setRaw] = useState("");
  const [area, setArea] = useState(false);
  const amount = parseAmount(raw);
  const weights = units.map((u) => (advanced && area ? u.area : 1));
  const total = weights.reduce((sum, n) => sum + n, 0);
  // Round cumulative shares so the last unit settles the exact remainder.
  let sum = 0;
  const shares: number[] = [];
  for (const weight of weights) {
    const before = Math.round((amount * sum) / total);
    sum += weight;
    shares.push(Math.round((amount * sum) / total) - before);
  }
  return (
    <details open={expanded} className="mt-3 border-t border-slate-200 pt-3">
      <summary className="py-2 font-semibold">محاسبه شارژ آزمایشی</summary>
      <p className="mb-2 text-xs leading-6 text-muted">
        هزینه بین هر {fa(units.length)} واحد، حتی واحدهای خالی، تقسیم می‌شود. این محاسبه بدهی ایجاد
        نمی‌کند.
      </p>
      <input
        className={input}
        inputMode="numeric"
        aria-label="هزینه کل ساختمان"
        placeholder="هزینه کل ساختمان به تومان"
        value={raw}
        onChange={(e) => setRaw(e.target.value)}
      />
      <select
        className={input + " my-2 bg-white"}
        aria-label="روش تقسیم"
        value={area ? "area" : "equal"}
        onChange={(e) => setArea(e.target.value === "area")}
      >
        <option value="equal">مساوی</option>
        <option disabled={!advanced} value="area">
          به نسبت متراژ
        </option>
      </select>
      {amount > 0 ? (
        <>
          <p className="text-sm font-bold">
            جمع سهم‌ها · {fa(shares.reduce((a, b) => a + b, 0))} تومان
          </p>
          <div className="max-h-48 overflow-auto">
            {units.map((unit, i) => (
              <div
                className="flex justify-between border-b border-slate-100 py-2 text-sm"
                key={unit.number}
              >
                <span>
                  واحد {fa(unit.number)} · {fa(unit.area)} متر
                </span>
                <strong>{fa(shares[i])}</strong>
              </div>
            ))}
          </div>
        </>
      ) : (
        raw && <p role="alert">مبلغی بیشتر از صفر و حداکثر ۱۲ رقمی وارد کنید.</p>
      )}
    </details>
  );
}
export function Ledger({
  access,
  initialMode,
  entries,
  update,
}: {
  access: PanelAccess;
  initialMode?: string;
  entries: Movement[];
  update: (items: Movement[]) => void;
}) {
  const [income, setIncome] = useState(
    !access.expense || (initialMode === "income" && access.income),
  );
  const [error, setError] = useState("");
  const [chargeOpen, setChargeOpen] = useState(initialMode === "charge" && access.charge);
  const label = income ? "دریافت" : "هزینه";
  return (
    <section
      className="min-w-0 [border:1px_solid_#dce5ef] rounded-[20px] p-5 bg-white text-[color:#193c5b] max-[640px]:p-4"
      aria-label="عملیات مالی"
    >
      <div className="flex items-center flex-wrap gap-3 justify-between mb-4">
        <h2 className="font-bold">عملیات مالی</h2>
        <span className="rounded-[8px] [background:#fff5df] text-[color:#79500e] py-1 px-[10px] text-[14px]">
          آزمایشی · بدون ثبت واقعی
        </span>
      </div>
      <div
        className="grid grid-cols-[repeat(3,_minmax(0,_1fr))] gap-3 max-[640px]:grid-cols-[minmax(0,_1fr)]"
        role="group"
        aria-label="انتخاب عملیات مالی"
      >
        {[false, true].map((value) => (
          <button
            key={String(value)}
            disabled={value ? !access.income : !access.expense}
            type="button"
            aria-pressed={income === value && (value ? access.income : access.expense)}
            className="[--action-color:#b34a42] [--action-soft:#fff1ef] relative flex items-center gap-3 min-w-0 min-h-[88px] [border:1px_solid_#d6e0ec] rounded-[14px] p-4 bg-white text-[color:#193c5b] text-start cursor-pointer [&[data-tone=income]]:[--action-color:#18785f] [&[data-tone=income]]:[--action-soft:#eaf8f1] [&[data-tone=charge]]:[--action-color:#90601b] [&[data-tone=charge]]:[--action-soft:#fff6e6] [&:hover:not(:disabled)]:[background:#f6f9fd] [&:hover:not(:disabled)]:[border-color:#91aac5] [&[aria-pressed=true]:not(:disabled)]:[border:2px_solid_#285e99] [&[aria-pressed=true]:not(:disabled)]:[background:#f0f6ff] [&[aria-pressed=true]:not(:disabled)]:p-[15px] [&:disabled]:opacity-[0.5] [&:disabled]:cursor-not-allowed [&:focus-visible]:[outline:3px_solid_#285e99] [&:focus-visible]:[outline-offset:3px] max-[640px]:min-h-[76px]"
            data-tone={value ? "income" : "expense"}
            onClick={() => {
              setIncome(value);
              setError("");
            }}
          >
            <span className="grid place-items-center w-[42px] h-[42px] shrink-0 rounded-[12px] text-[color:var(--action-color)] [background:var(--action-soft)]">
              {value ? (
                <ArrowDownLeft size={19} aria-hidden="true" />
              ) : (
                <ArrowUpRight size={19} aria-hidden="true" />
              )}
            </span>
            <span className="grid gap-1 min-w-0 [&_strong]:text-[16px] [&_strong]:leading-[1.8]">
              <strong>{value ? "ثبت دریافت" : "ثبت هزینه"}</strong>
              <span className="text-[14px] leading-[1.8] text-[color:#4b5e73]">
                {income === value && (value ? access.income : access.expense)
                  ? "✓ انتخاب شده"
                  : value
                    ? "ورود وجه به صندوق"
                    : "پرداخت هزینه ساختمان"}
              </span>
            </span>
          </button>
        ))}
        <button
          type="button"
          disabled={!access.charge}
          className="[--action-color:#b34a42] [--action-soft:#fff1ef] relative flex items-center gap-3 min-w-0 min-h-[88px] [border:1px_solid_#d6e0ec] rounded-[14px] p-4 bg-white text-[color:#193c5b] text-start cursor-pointer [&[data-tone=income]]:[--action-color:#18785f] [&[data-tone=income]]:[--action-soft:#eaf8f1] [&[data-tone=charge]]:[--action-color:#90601b] [&[data-tone=charge]]:[--action-soft:#fff6e6] [&:hover:not(:disabled)]:[background:#f6f9fd] [&:hover:not(:disabled)]:[border-color:#91aac5] [&[aria-pressed=true]:not(:disabled)]:[border:2px_solid_#285e99] [&[aria-pressed=true]:not(:disabled)]:[background:#f0f6ff] [&[aria-pressed=true]:not(:disabled)]:p-[15px] [&:disabled]:opacity-[0.5] [&:disabled]:cursor-not-allowed [&:focus-visible]:[outline:3px_solid_#285e99] [&:focus-visible]:[outline-offset:3px] max-[640px]:min-h-[76px]"
          data-tone="charge"
          onClick={() => setChargeOpen(true)}
          aria-haspopup="dialog"
        >
          <span className="grid place-items-center w-[42px] h-[42px] shrink-0 rounded-[12px] text-[color:var(--action-color)] [background:var(--action-soft)]">
            <ReceiptText size={20} aria-hidden="true" />
          </span>
          <span className="grid gap-1 min-w-0 [&_strong]:text-[16px] [&_strong]:leading-[1.8]">
            <strong>محاسبه شارژ</strong>
            <span className="text-[14px] leading-[1.8] text-[color:#4b5e73]">
              تقسیم هزینه بین واحدها
            </span>
          </span>
        </button>
      </div>
      {(income ? access.income : access.expense) && (
        <form
          key={label}
          className="grid grid-cols-[repeat(2,_minmax(0,_1fr))] gap-4 mt-5 [border-top:1px_solid_#e1e8f0] pt-5 [&_h3]:[grid-column:1_/_-1] [&_h3]:m-0 [&_h3]:font-bold max-[640px]:grid-cols-[minmax(0,_1fr)] max-[640px]:[&_button]:[grid-column:1_/_-1] max-[640px]:[&_p]:[grid-column:1_/_-1]"
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const data = new FormData(form);
            const title = String(data.get("title")).trim();
            const amount = parseAmount(String(data.get("amount")));
            if (!title || !amount) {
              setError(
                !title
                  ? "شرح " + label + " را بنویسید."
                  : "مبلغی بیشتر از صفر و حداکثر ۱۲ رقمی وارد کنید.",
              );
              return;
            }
            update([{ title, delta: income ? amount : -amount }, ...entries]);
            setError("");
            form.reset();
          }}
        >
          <h3>ثبت آزمایشی {label}</h3>
          <label className="grid gap-2 min-w-0 text-[color:#304c67] text-[16px] [&_input]:min-h-[52px]">
            شرح {label}
            <input
              name="title"
              className={input}
              required
              maxLength={70}
              placeholder={"شرح " + label}
              aria-label={"شرح " + label}
            />
          </label>
          <label className="grid gap-2 min-w-0 text-[color:#304c67] text-[16px] [&_input]:min-h-[52px]">
            مبلغ (تومان)
            <input
              className={input}
              required
              name="amount"
              inputMode="numeric"
              placeholder="مبلغ به تومان"
              aria-label="مبلغ به تومان"
            />
          </label>
          {error && (
            <p role="alert" className="text-sm text-red-700 sm:col-span-2">
              {error}
            </p>
          )}
          <button className={action + " sm:col-span-2"}>ثبت آزمایشی {label}</button>
        </form>
      )}
      {access.reports && (
        <div className="max-h-48 overflow-auto" aria-live="polite">
          {entries.map((c, i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-2 border-b border-slate-100 text-sm [overflow-wrap:anywhere]"
            >
              <span>
                {c.title} · {c.delta > 0 ? "دریافت" : "هزینه"} {fa(Math.abs(c.delta))} تومان
              </span>
              <button
                className="min-h-11 shrink-0 text-red-700"
                onClick={() => update(entries.filter((_, index) => index !== i))}
              >
                حذف
              </button>
            </div>
          ))}
        </div>
      )}
      {access.charge && chargeOpen && (
        <Modal
          title="تقسیم هزینه بین واحدها"
          description="آزمایشی · بدون صدور بدهی واقعی"
          onClose={() => setChargeOpen(false)}
          compact
        >
          <div className="px-5 pb-5">
            <ChargePreview advanced={access.advanced} expanded />
          </div>
        </Modal>
      )}
      {access.reports && (
        <details
          id="dues-list"
          open={initialMode === "debtors"}
          className="mt-2 border-t border-slate-200 pt-3"
        >
          <summary className="py-2 font-semibold">بدهکاران آزمایشی</summary>
          {debtors.map((d) => (
            <p className="py-2 text-sm" key={d.unit}>
              واحد {fa(d.unit)} · {fa(d.amount)} تومان
            </p>
          ))}
        </details>
      )}
    </section>
  );
}
