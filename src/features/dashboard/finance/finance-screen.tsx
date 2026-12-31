"use client";
import { useState, type FormEvent } from "react";
import {
  ArrowLeftRight,
  Banknote,
  CreditCard,
  FileChartColumn,
  ReceiptText,
  Settings2,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { type DashboardRole } from "@/config/routes";
import { building, debtors, formatNumber } from "../demo/demo-data";
import { useDemo } from "../demo/demo-context";
import { Disclosure } from "../shared/disclosure";
import { DebtorList } from "./debtor-list";
import { PageHeading, SectionHeading, Panel, Pill } from "../shared/ui";
function FinancialDraft({ kind }: { kind: "expense" | "income" | "charge" | "receipt" }) {
  const [status, setStatus] = useState("");
  const [amount, setAmount] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("پیش‌نمایش سند آماده شد. ذخیرهٔ سند و عملیات مالی واقعی هنوز فعال نیست.");
  }
  return (
    <form
      className="grid gap-[15px] [&_label]:grid [&_label]:gap-[7px] [&_label]:text-[11px] [&_label]:text-muted [&_input:not([type=checkbox])]:w-full [&_input:not([type=checkbox])]:[border:1px_solid_var(--line)] [&_input:not([type=checkbox])]:rounded-[8px] [&_input:not([type=checkbox])]:py-[10px] [&_input:not([type=checkbox])]:px-3 [&_input:not([type=checkbox])]:[font:inherit] [&_input:not([type=checkbox])]:text-[12px] [&_input:not([type=checkbox])]:bg-surface [&_input:not([type=checkbox])]:text-ink [&_input:not([type=checkbox])]:min-h-[43px] [&_select]:w-full [&_select]:[border:1px_solid_var(--line)] [&_select]:rounded-[8px] [&_select]:py-[10px] [&_select]:px-3 [&_select]:[font:inherit] [&_select]:text-[12px] [&_select]:bg-surface [&_select]:text-ink [&_select]:min-h-[43px] [&_textarea]:w-full [&_textarea]:[border:1px_solid_var(--line)] [&_textarea]:rounded-[8px] [&_textarea]:py-[10px] [&_textarea]:px-3 [&_textarea]:[font:inherit] [&_textarea]:text-[12px] [&_textarea]:bg-surface [&_textarea]:text-ink [&_textarea]:min-h-[100px] [&_textarea]:[resize:vertical] [&_input:focus]:[outline:2px_solid_#577aa938] [&_input:focus]:[border-color:#9cb2ce] [&_select:focus]:[outline:2px_solid_#577aa938] [&_select:focus]:[border-color:#9cb2ce] [&_textarea:focus]:[outline:2px_solid_#577aa938] [&_textarea:focus]:[border-color:#9cb2ce]"
      onSubmit={submit}
    >
      <div className="grid grid-cols-[1fr_1fr] gap-[13px] max-[768px]:grid-cols-[1fr]">
        <label>
          عنوان
          <input
            name="title"
            placeholder={kind === "charge" ? "مثلاً شارژ تیرماه" : "شرح سند"}
            required
            maxLength={100}
          />
        </label>
        <label>
          مبلغ (تومان)
          <input
            name="amount"
            type="number"
            min="1"
            step="1"
            max="1000000000000"
            value={amount}
            onChange={(event) => {
              setAmount(event.target.value);
              setStatus("");
            }}
            required
            inputMode="numeric"
          />
        </label>
      </div>
      {kind === "charge" ? (
        <label>
          روش تقسیم
          <select defaultValue="equal">
            <option value="equal">مساوی بین واحدها — پیش‌نمایش</option>
            <option disabled>بر اساس متراژ — به‌زودی</option>
            <option disabled>بر اساس نفرات — به‌زودی</option>
          </select>
        </label>
      ) : (
        <label>
          حساب
          <select>
            <option>حساب بانک ساختمان</option>
            <option>صندوق ساختمان</option>
          </select>
        </label>
      )}
      <p className="mt-3 text-[9px] text-muted leading-[1.9]">
        این فرم فقط پیش‌نمایش رابط است؛ محاسبه، ثبت سند و جابه‌جایی پول انجام نمی‌شود.
      </p>
      <button
        className="min-h-[41px] rounded-[9px] py-[9px] px-4 inline-flex items-center justify-center gap-[7px] [font:inherit] text-[11px] [font-weight:550] cursor-pointer text-link! [border:1px_solid_var(--border)] bg-surface [&:hover]:[background:var(--brand-soft)] [&:disabled]:opacity-[0.45] [&:disabled]:cursor-not-allowed"
        type="submit"
      >
        پیش‌نمایش سند
      </button>
      {status && (
        <p
          role="status"
          className="text-[11px] py-[10px] px-3 rounded-[8px] [background:var(--surface-soft)] text-success"
        >
          {status}
          {amount &&
            ` \u0645\u0628\u0644\u063A: ${formatNumber(Number(amount))} \u062A\u0648\u0645\u0627\u0646`}
        </p>
      )}
    </form>
  );
}
export function FinanceScreen({ role }: { role: DashboardRole }) {
  const manager = role === "manager";
  const { resident } = useDemo();
  return (
    <>
      <PageHeading
        title="امور مالی"
        subtitle={
          manager
            ? "مدیریت دریافت، هزینه، شارژ و گزارشات ساختمان"
            : "بدهی‌ها، پرداخت‌ها و گردش حساب شخصی"
        }
      />
      <div className="[&_>_*]:min-w-0 grid grid-cols-[1.2fr_1fr] gap-5 [align-items:start] max-[1024px]:grid-cols-[1fr]">
        <div className="[&_>_*]:min-w-0 grid gap-[17px]">
          {manager ? (
            <>
              <Panel title="موجودی حساب‌های ساختمان" icon={Wallet}>
                <div className="text-link text-[28px] [font-weight:750] pt-5 [&_small]:text-[11px] [&_small]:text-[color:var(--secondary)] [&_small]:font-normal [&_small]:ms-[7px]">
                  {formatNumber(building.balance)}
                  <small>تومان</small>
                </div>
                <div className="ui-workspace-row flex justify-between items-center gap-3 py-[15px] px-0 [border-bottom:1px_solid_var(--line)] [&:last-child]:[border-bottom:0] [&_strong]:text-[12px] [&_strong]:font-semibold [&_p]:block [&_p]:text-[10px] [&_p]:text-[color:var(--secondary)] [&_p]:mt-[3px] [&_small]:block [&_small]:text-[10px] [&_small]:text-[color:var(--secondary)] [&_small]:mt-[3px]">
                  <div>
                    <strong>حساب بانک</strong>
                    <small>فعال · ماندهٔ دفتری نمونه</small>
                  </div>
                  <strong>{formatNumber(building.bank)}</strong>
                </div>
                <div className="ui-workspace-row flex justify-between items-center gap-3 py-[15px] px-0 [border-bottom:1px_solid_var(--line)] [&:last-child]:[border-bottom:0] [&_strong]:text-[12px] [&_strong]:font-semibold [&_p]:block [&_p]:text-[10px] [&_p]:text-[color:var(--secondary)] [&_p]:mt-[3px] [&_small]:block [&_small]:text-[10px] [&_small]:text-[color:var(--secondary)] [&_small]:mt-[3px]">
                  <div>
                    <strong>صندوق ساختمان</strong>
                    <small>فعال · ماندهٔ دفتری نمونه</small>
                  </div>
                  <strong>{formatNumber(building.cash)}</strong>
                </div>
              </Panel>
              <div className="bg-surface [border:1px_solid_var(--border)] rounded-[13px] overflow-hidden [&_>_.ui-workspace-row]:px-[17px]">
                <div className="ui-workspace-row flex justify-between items-center gap-3 py-[15px] px-0 [border-bottom:1px_solid_var(--line)] [&:last-child]:[border-bottom:0] [&_strong]:text-[12px] [&_strong]:font-semibold [&_p]:block [&_p]:text-[10px] [&_p]:text-[color:var(--secondary)] [&_p]:mt-[3px] [&_small]:block [&_small]:text-[10px] [&_small]:text-[color:var(--secondary)] [&_small]:mt-[3px]">
                  <div>
                    <strong>مطالبات واحدها</strong>
                    <small>۳ واحد بدهکار</small>
                  </div>
                  <strong>
                    {formatNumber(debtors.reduce((sum, item) => sum + item.amount, 0))} تومان
                  </strong>
                </div>
                <div className="ui-workspace-row flex justify-between items-center gap-3 py-[15px] px-0 [border-bottom:1px_solid_var(--line)] [&:last-child]:[border-bottom:0] [&_strong]:text-[12px] [&_strong]:font-semibold [&_p]:block [&_p]:text-[10px] [&_p]:text-[color:var(--secondary)] [&_p]:mt-[3px] [&_small]:block [&_small]:text-[10px] [&_small]:text-[color:var(--secondary)] [&_small]:mt-[3px]">
                  <strong>هزینه‌های پرداخت‌نشده</strong>
                  <strong>۳٬۰۰۰٬۰۰۰ تومان</strong>
                </div>
              </div>
              <Panel title="بدهکاران شارژ" icon={CreditCard}>
                <div id="debtors">
                  <DebtorList />
                </div>
              </Panel>
            </>
          ) : (
            <>
              <div className="text-white p-[25px] rounded-[14px] [background:linear-gradient(115deg,_var(--brand-deep),_var(--brand))] relative overflow-hidden [&::after]:content-[''] [&::after]:absolute [&::after]:w-[180px] [&::after]:h-[180px] [&::after]:[border:28px_solid_#ffffff05] [&::after]:rounded-[50%] [&::after]:[top:-65px] [&::after]:[left:-40px] [&::after]:[pointer-events:none] [&_>_small]:block [&_>_small]:text-[color:#c4d2e3] [&_>_small]:text-[11px] [&_>_a]:flex [&_>_a]:justify-between [&_>_a]:items-center [&_>_a]:pt-[13px] [&_>_a]:mt-[17px] [&_>_a]:[border-top:1px_solid_#ffffff25] [&_>_a]:text-[color:#e3c88e] [&_>_a]:text-[11px] max-[768px]:p-[21px]">
                <small>مانده بدهی من · واحد {formatNumber(resident.unit)}</small>
                <div className="text-[clamp(25px,_3vw,_34px)] [font-weight:750] leading-[1.5] mt-2 tracking-[-0.6px] [&_small]:font-normal [&_small]:text-[11px] [&_small]:ms-[7px] [&_small]:text-[color:#b6c8dd] max-[768px]:text-[29px]">
                  {formatNumber(resident.debt)}
                  <small>تومان</small>
                </div>
              </div>
              <Panel title="خلاصه حساب من">
                <div className="ui-workspace-row flex justify-between items-center gap-3 py-[15px] px-0 [border-bottom:1px_solid_var(--line)] [&:last-child]:[border-bottom:0] [&_strong]:text-[12px] [&_strong]:font-semibold [&_p]:block [&_p]:text-[10px] [&_p]:text-[color:var(--secondary)] [&_p]:mt-[3px] [&_small]:block [&_small]:text-[10px] [&_small]:text-[color:var(--secondary)] [&_small]:mt-[3px]">
                  <strong>واحد فعال</strong>
                  <span>واحد {formatNumber(resident.unit)}</span>
                </div>
                <div className="ui-workspace-row flex justify-between items-center gap-3 py-[15px] px-0 [border-bottom:1px_solid_var(--line)] [&:last-child]:[border-bottom:0] [&_strong]:text-[12px] [&_strong]:font-semibold [&_p]:block [&_p]:text-[10px] [&_p]:text-[color:var(--secondary)] [&_p]:mt-[3px] [&_small]:block [&_small]:text-[10px] [&_small]:text-[color:var(--secondary)] [&_small]:mt-[3px]">
                  <strong>آخرین شارژ</strong>
                  <span>{resident.charge}</span>
                </div>
                <div className="ui-workspace-row flex justify-between items-center gap-3 py-[15px] px-0 [border-bottom:1px_solid_var(--line)] [&:last-child]:[border-bottom:0] [&_strong]:text-[12px] [&_strong]:font-semibold [&_p]:block [&_p]:text-[10px] [&_p]:text-[color:var(--secondary)] [&_p]:mt-[3px] [&_small]:block [&_small]:text-[10px] [&_small]:text-[color:var(--secondary)] [&_small]:mt-[3px]">
                  <strong>وضعیت</strong>
                  <Pill tone="gold">پرداخت نشده</Pill>
                </div>
                <p className="mt-3 text-[9px] text-muted leading-[1.9]">
                  پرداخت آنلاین در این نسخه فعال نیست.
                </p>
              </Panel>
            </>
          )}
        </div>
        <div>
          <SectionHeading title={manager ? "عملیات مالی" : "حساب شخصی من"} />
          <div className="bg-surface [border:1px_solid_var(--border)] rounded-[13px] overflow-hidden [&_>_.ui-workspace-row]:px-[17px]">
            {manager ? (
              <>
                <Disclosure
                  id="charge-menu"
                  title="صدور شارژ"
                  description="محاسبه، پیش‌نمایش و صدور"
                  icon={ReceiptText}
                >
                  <FinancialDraft kind="charge" />
                </Disclosure>
                <Disclosure
                  id="receipt-menu"
                  title="دریافت‌ها و پرداخت واحدها"
                  description="دریافت، تخصیص، استرداد و اصلاح"
                  icon={CreditCard}
                >
                  <p>دریافت نمونه از واحد ۵: ۲٬۴۰۰٬۰۰۰ تومان</p>
                  <p>تاریخ مالی: ۱۴۰۵/۰۳/۲۸ · زمان ثبت: ۱۰:۳۲</p>
                  <FinancialDraft kind="receipt" />
                </Disclosure>
                <Disclosure
                  id="expense-menu"
                  title="هزینه‌ها و پرداخت هزینه"
                  description="ثبت، پرداخت کامل یا قسمتی، اصلاح"
                  icon={Wallet}
                >
                  <p>سرویس آسانسور: ۸٬۰۰۰٬۰۰۰ تومان · باقی‌مانده: ۳٬۰۰۰٬۰۰۰ تومان</p>
                  <FinancialDraft kind="expense" />
                </Disclosure>
                <Disclosure
                  id="income-menu"
                  title="درآمدها"
                  description="درآمدهای مستقل ساختمان"
                  icon={TrendingUp}
                >
                  <p>اجاره فضای مشاع: ۱٬۰۰۰٬۰۰۰ تومان</p>
                  <FinancialDraft kind="income" />
                </Disclosure>
                <Disclosure
                  title="انتقال بین حساب‌ها"
                  description="صندوق، بانک و سوابق انتقال"
                  icon={ArrowLeftRight}
                >
                  <p>تأمین صندوق از بانک: ۲٬۰۰۰٬۰۰۰ تومان</p>
                  <p>تاریخ نمونه: ۱۴۰۵/۰۳/۲۵</p>
                </Disclosure>
                <Disclosure
                  title="مطالبات و دریافت‌ها"
                  description="مطالبات ناشی از اصلاحات و وصول"
                  icon={Banknote}
                >
                  <p>طلب از پیمانکار: ۵۰۰٬۰۰۰ تومان</p>
                </Disclosure>
                <Disclosure
                  id="manager-reports-menu"
                  title="گزارشات مالی"
                  description="خلاصه، مانده و گردش حساب‌ها و واحدها"
                  icon={FileChartColumn}
                >
                  <ul className="grid gap-[7px] ps-[18px]">
                    <li>خلاصه مالی ساختمان</li>
                    <li>مانده صندوق و بانک</li>
                    <li>بدهکاران و مطالبات واحدها</li>
                    <li>کاردکس هر واحد و شخص</li>
                  </ul>
                </Disclosure>
                <Disclosure
                  title="راه‌اندازی و تنظیمات مالی"
                  description="حساب‌ها، دوره‌ها و افتتاحیه"
                  icon={Settings2}
                >
                  <ul>
                    <li>تعریف حساب صندوق و بانک</li>
                    <li>دوره مالی و حساب اشخاص</li>
                    <li>مانده افتتاحیه و شفافیت مالی</li>
                  </ul>
                </Disclosure>
                <div className="ui-workspace-row flex justify-between items-center gap-3 py-[15px] px-0 [border-bottom:1px_solid_var(--line)] [&:last-child]:[border-bottom:0] [&_strong]:text-[12px] [&_strong]:font-semibold [&_p]:block [&_p]:text-[10px] [&_p]:text-[color:var(--secondary)] [&_p]:mt-[3px] [&_small]:block [&_small]:text-[10px] [&_small]:text-[color:var(--secondary)] [&_small]:mt-[3px]">
                  <strong>جریمه‌ها</strong>
                  <Pill tone="muted">غیرفعال</Pill>
                </div>
              </>
            ) : (
              <>
                <Disclosure
                  id="my-dues-menu"
                  title="بدهی‌های من"
                  description="شارژ، سررسید و مانده پرداخت"
                  icon={ReceiptText}
                >
                  <p>{resident.charge}</p>
                  <p>
                    مانده: <strong>{formatNumber(resident.debt)} تومان</strong>
                  </p>
                  <p>سررسید نمونه: ۱۴۰۵/۰۴/۰۵</p>
                </Disclosure>
                <Disclosure
                  id="my-payments-menu"
                  title="پرداخت‌های من"
                  description="رسیدها و استردادهای من"
                  icon={CreditCard}
                >
                  <p>پرداخت شارژ اردیبهشت: ۲۴۰٬۰۰۰ تومان</p>
                  <p>تاریخ مالی: ۱۴۰۵/۰۲/۱۵ · زمان ثبت: ۱۸:۲۲</p>
                  <Pill tone="green">تسویه‌شده · نمونه</Pill>
                </Disclosure>
                <Disclosure
                  id="my-statement-menu"
                  title="حساب من (کاردکس)"
                  description="گردش بدهی، پرداخت و اعتبار شخص"
                  icon={Wallet}
                >
                  <p>مانده بدهی: {formatNumber(resident.debt)} تومان</p>
                  <p>واحد فعال: {formatNumber(resident.unit)}</p>
                </Disclosure>
                <Disclosure
                  title="هزینه‌ها و درآمدهای ساختمان"
                  description="شفافیت مالی ساختمان"
                  icon={FileChartColumn}
                >
                  <p>سرویس آسانسور: ۸٬۰۰۰٬۰۰۰ تومان</p>
                  <p>درآمد اجاره فضای مشاع: ۱٬۰۰۰٬۰۰۰ تومان</p>
                </Disclosure>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
