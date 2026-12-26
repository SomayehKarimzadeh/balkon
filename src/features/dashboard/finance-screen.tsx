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
import { building, debtors, formatNumber } from "./demo-data";
import { useDemo } from "./demo-context";
import { Disclosure } from "./disclosure";
import { DebtorList } from "./debtor-list";
import { PageHeading, SectionHeading, Panel, Pill } from "./ui";
import styles from "./workspace.module.css";

function FinancialDraft({ kind }: { kind: "expense" | "income" | "charge" | "receipt" }) {
  const [status, setStatus] = useState("");
  const [amount, setAmount] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("پیش‌نمایش سند آماده شد. ذخیرهٔ سند و عملیات مالی واقعی هنوز فعال نیست.");
  }
  return (
    <form className={styles.form} onSubmit={submit}>
      <div className={styles.formColumns}>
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
      <p className={styles.panelNote}>
        این فرم فقط پیش‌نمایش رابط است؛ محاسبه، ثبت سند و جابه‌جایی پول انجام نمی‌شود.
      </p>
      <button className={styles.secondaryButton} type="submit">
        پیش‌نمایش سند
      </button>
      {status && (
        <p role="status" className={styles.formStatus}>
          {status}
          {amount && ` مبلغ: ${formatNumber(Number(amount))} تومان`}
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
      <div className={styles.twoColumns}>
        <div className={styles.stack}>
          {manager ? (
            <>
              <Panel title="موجودی حساب‌های ساختمان" icon={Wallet}>
                <div className={styles.financialTotal}>
                  {formatNumber(building.balance)}
                  <small>تومان</small>
                </div>
                <div className={styles.row}>
                  <div>
                    <strong>حساب بانک</strong>
                    <small>فعال · ماندهٔ دفتری نمونه</small>
                  </div>
                  <strong>{formatNumber(building.bank)}</strong>
                </div>
                <div className={styles.row}>
                  <div>
                    <strong>صندوق ساختمان</strong>
                    <small>فعال · ماندهٔ دفتری نمونه</small>
                  </div>
                  <strong>{formatNumber(building.cash)}</strong>
                </div>
              </Panel>
              <div className={styles.list}>
                <div className={styles.row}>
                  <div>
                    <strong>مطالبات واحدها</strong>
                    <small>۳ واحد بدهکار</small>
                  </div>
                  <strong>
                    {formatNumber(debtors.reduce((sum, item) => sum + item.amount, 0))} تومان
                  </strong>
                </div>
                <div className={styles.row}>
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
              <div className={styles.balanceCard}>
                <small>مانده بدهی من · واحد {formatNumber(resident.unit)}</small>
                <div className={styles.balanceAmount}>
                  {formatNumber(resident.debt)}
                  <small>تومان</small>
                </div>
              </div>
              <Panel title="خلاصه حساب من">
                <div className={styles.row}>
                  <strong>واحد فعال</strong>
                  <span>واحد {formatNumber(resident.unit)}</span>
                </div>
                <div className={styles.row}>
                  <strong>آخرین شارژ</strong>
                  <span>{resident.charge}</span>
                </div>
                <div className={styles.row}>
                  <strong>وضعیت</strong>
                  <Pill tone="gold">پرداخت نشده</Pill>
                </div>
                <p className={styles.panelNote}>پرداخت آنلاین در این نسخه فعال نیست.</p>
              </Panel>
            </>
          )}
        </div>
        <div>
          <SectionHeading title={manager ? "عملیات مالی" : "حساب شخصی من"} />
          <div className={styles.list}>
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
                  <ul className={styles.reportList}>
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
                <div className={styles.row}>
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
