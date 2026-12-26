"use client";

import { useState } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import styles from "./login.module.css";

type PasswordFieldProps = {
  value: string;
  error?: string;
  disabled?: boolean;
  onChange: (value: string) => void;
};

export function PasswordField({ value, error, disabled, onChange }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  return (
    <div className={styles.field}>
      <label htmlFor="login-password">رمز عبور</label>
      <div className={styles.inputWrap}>
        <LockKeyhole className={styles.inputIcon} size={19} aria-hidden="true" />
        <input
          id="login-password"
          name="password"
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete="current-password"
          placeholder="رمز عبور خود را وارد کنید"
          required
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "password-error" : undefined}
          dir="ltr"
          className={styles.passwordInput}
        />
        <button
          type="button"
          className={styles.passwordToggle}
          aria-label={visible ? "مخفی‌کردن رمز عبور" : "نمایش رمز عبور"}
          aria-pressed={visible}
          aria-controls="login-password"
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
        </button>
      </div>
      {error && (
        <p id="password-error" className={styles.fieldError}>
          {error}
        </p>
      )}
    </div>
  );
}
