"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Info, Smartphone } from "lucide-react";
import { useHydrated } from "@/hooks/use-hydrated";
import { RoleSelectionDialog } from "./role-selection-dialog";
import { demoRolePaths } from "./roles";
import { validateMobile } from "./validation";
import styles from "./login.module.css";

export function DemoLoginForm() {
  const router = useRouter();
  const hydrated = useHydrated();
  const [mobile, setMobile] = useState("");
  const [error, setError] = useState<string>();
  const [selectingRole, setSelectingRole] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const error = validateMobile(mobile);
    setError(error);
    if (error) {
      ref.current?.focus();
      return;
    }
    setSelectingRole(true);
  }
  return (
    <>
      <div className={styles.previewNotice}>
        <Info size={18} aria-hidden="true" />
        <p>
          <strong>نسخهٔ آزمایشی</strong>بدون دریافت پیامک وارد پیش‌نمایش می‌شوید.
        </p>
      </div>
      <form className={styles.form} onSubmit={submit} noValidate aria-label="ورود نمایشی">
        <div className={styles.field}>
          <label htmlFor="demo-mobile">شماره موبایل</label>
          <div className={styles.inputWrap}>
            <Smartphone size={19} className={styles.inputIcon} aria-hidden="true" />
            <input
              ref={ref}
              id="demo-mobile"
              name="mobile"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              value={mobile}
              placeholder="09123456789"
              maxLength={22}
              required
              aria-invalid={Boolean(error)}
              aria-describedby={`demo-mobile-help${error ? " demo-mobile-error" : ""}`}
              onChange={(event) => {
                setMobile(event.target.value);
                setError(undefined);
              }}
            />
          </div>
          <p id="demo-mobile-help" className={styles.fieldHint}>
            شماره فقط در همین مرورگر بررسی می‌شود.
          </p>
          {error && (
            <p id="demo-mobile-error" className={styles.fieldError} role="alert">
              {error}
            </p>
          )}
        </div>
        <button className={styles.submitButton} type="submit" disabled={!hydrated}>
          {hydrated ? "ادامه و انتخاب نقش" : "در حال آماده‌سازی فرم…"}
          <ArrowLeft size={18} aria-hidden="true" />
        </button>
        <p className={styles.formHint}>با دیدن نسخهٔ آزمایشی، حسابی برای شما ساخته نمی‌شود.</p>
      </form>
      {selectingRole && (
        <RoleSelectionDialog onConfirm={(role) => router.push(demoRolePaths[role])} />
      )}
    </>
  );
}
