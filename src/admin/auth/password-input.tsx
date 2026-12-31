"use client";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export function AdminPasswordInput({
  value,
  onChange,
  disabled,
  error,
}: {
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
  error?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="grid gap-2">
      <label htmlFor="admin-password" className="text-base font-semibold text-ink">
        رمز عبور
      </label>
      <div className="relative">
        <input
          id="admin-password"
          name="password"
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          required
          maxLength={512}
          autoComplete="current-password"
          dir="ltr"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "admin-password-error" : undefined}
          className="min-h-14 w-full min-w-0 rounded-xl border border-line bg-surface py-3 ps-24 pe-4 text-base text-ink outline-none focus:border-link focus:ring-2 focus:ring-link/20 aria-invalid:border-danger disabled:bg-soft"
        />
        <button
          type="button"
          disabled={disabled}
          onClick={() => setVisible(!visible)}
          aria-label={visible ? "پنهان کردن رمز عبور" : "نمایش رمز عبور"}
          aria-pressed={visible}
          aria-controls="admin-password"
          className="absolute inset-y-1 end-1 inline-flex min-h-12 items-center justify-center gap-1.5 rounded-lg px-3 text-sm text-link hover:bg-soft disabled:opacity-60"
        >
          {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          {visible ? "پنهان" : "نمایش"}
        </button>
      </div>
      {error && (
        <p id="admin-password-error" className="text-sm leading-7 text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
