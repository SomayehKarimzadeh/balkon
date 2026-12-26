import type { PanelAccess } from "./panel-access";
import { useState } from "react";
import { normalizeDigits } from "@/features/auth/validation";
import { units, formatNumber as fa, debtors } from "./demo-data";
import { ArrowDownLeft, ArrowUpRight, ReceiptText } from "lucide-react";
import { Modal } from "./modal";
import styles from "./finance-actions.module.css";

export type Movement = { title: string; delta: number };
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
  const [chargeOpen, setChargeOpen] = useState(false);
  const label = income ? "دریافت" : "هزینه";
  return (
    <section className={styles.section} aria-label="عملیات مالی">
      <div className={styles.header}>
        <h2 className="font-bold">عملیات مالی</h2>
        <span className={styles.badge}>آزمایشی · بدون ثبت واقعی</span>
      </div>
      <div className={styles.actions} role="group" aria-label="انتخاب عملیات مالی">
        {[false, true].map((value) => (
          <button
            key={String(value)}
            disabled={value ? !access.income : !access.expense}
            type="button"
            aria-pressed={income === value && (value ? access.income : access.expense)}
            className={styles.action}
            data-tone={value ? "income" : "expense"}
            onClick={() => {
              setIncome(value);
              setError("");
            }}
          >
            <span className={styles.icon}>
              {value ? (
                <ArrowDownLeft size={19} aria-hidden="true" />
              ) : (
                <ArrowUpRight size={19} aria-hidden="true" />
              )}
            </span>
            <span className={styles.actionText}>
              <strong>{value ? "ثبت دریافت" : "ثبت هزینه"}</strong>
              <span className={styles.hint}>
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
          className={styles.action}
          data-tone="charge"
          onClick={() => setChargeOpen(true)}
          aria-haspopup="dialog"
        >
          <span className={styles.icon}>
            <ReceiptText size={20} aria-hidden="true" />
          </span>
          <span className={styles.actionText}>
            <strong>محاسبه شارژ</strong>
            <span className={styles.hint}>تقسیم هزینه بین واحدها</span>
          </span>
        </button>
      </div>
      {(income ? access.income : access.expense) && (
        <form
          key={label}
          className={styles.form}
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
          <label className={styles.field}>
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
          <label className={styles.field}>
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
