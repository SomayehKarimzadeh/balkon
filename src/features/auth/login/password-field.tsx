"use client";
import { useState } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
type PasswordFieldProps = {
  value: string;
  error?: string;
  disabled?: boolean;
  onChange: (value: string) => void;
};
export function PasswordField({ value, error, disabled, onChange }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="login-password" className="text-[12px] font-[550]">
        رمز عبور
      </label>
      <div className="relative">
        <LockKeyhole
          className="absolute [inset-inline-start:15px] [top:16px] text-muted [pointer-events:none]"
          size={19}
          aria-hidden="true"
        />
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
          className="w-full h-[52px] rounded-[9px] [border:1px_solid_var(--line)] bg-surface text-ink outline-none transition-[border-color,box-shadow] duration-200 focus:border-[var(--brand-strong)] focus:shadow-[0_0_0_3px_#123b6326] aria-invalid:border-[#bc4949] aria-invalid:focus:shadow-[0_0_0_3px_#bc494915] disabled:bg-[var(--canvas)] placeholder:text-muted placeholder:opacity-100 py-3 pe-11 ps-[47px] text-[15px] placeholder:text-[13px] placeholder:tracking-normal placeholder:[font-family:var(--font-sans)] placeholder:[direction:rtl] placeholder:text-right max-[521px]:text-[16px]"
        />
        <button
          type="button"
          className="absolute [top:4px] [inset-inline-end:3px] w-[44px] h-[44px] border-0 rounded-[7px] [background:transparent] text-muted grid place-items-center [&:hover]:[background:var(--brand-soft)] [&:hover]:text-[color:var(--brand-strong)]"
          aria-label={visible ? "مخفی‌کردن رمز عبور" : "نمایش رمز عبور"}
          aria-pressed={visible}
          aria-controls="login-password"
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
        </button>
      </div>
      {error && (
        <p id="password-error" className="text-danger text-[11px] leading-[1.9]">
          {error}
        </p>
      )}
    </div>
  );
}
