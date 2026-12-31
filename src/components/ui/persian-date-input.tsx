"use client";
import { useEffect, useId, useRef, useState } from "react";
import { gregorianDateToPersian, persianDateToGregorian } from "@/lib/persian-date";

export function PersianDateInput({
  name,
  label,
  defaultValue = "",
  required = false,
}: {
  name: string;
  label: string;
  defaultValue?: string;
  required?: boolean;
}) {
  const [value, setValue] = useState(() =>
    gregorianDateToPersian(defaultValue).replace(/\d/g, (digit) =>
      Number(digit).toLocaleString("fa-IR"),
    ),
  );
  const [touched, setTouched] = useState(false);
  const id = useId();
  const ref = useRef<HTMLInputElement>(null);
  const date = value.trim() ? persianDateToGregorian(value) : null;
  const invalid = Boolean(value.trim() && !date);
  const message = "تاریخ شمسی معتبر را به شکل سال/ماه/روز وارد کنید.";
  useEffect(() => {
    ref.current?.setCustomValidity(invalid ? message : "");
  }, [invalid, value]);
  return (
    <div className="grid min-w-0 gap-2">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label} (شمسی)
      </label>
      <input
        ref={ref}
        required={required}
        id={id}
        type="text"
        inputMode="text"
        dir="ltr"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onBlur={() => setTouched(true)}
        onInvalid={(event) => {
          setTouched(true);
          if (required && !value.trim())
            event.currentTarget.setCustomValidity("تاریخ شمسی را وارد کنید.");
        }}
        placeholder="۱۴۰۵/۰۱/۰۱"
        maxLength={10}
        aria-invalid={touched && invalid}
        aria-describedby={`${id}-hint`}
        className="min-h-12 w-full min-w-0 rounded-xl border border-line bg-surface px-3 text-right text-base text-ink focus:border-link focus:outline-2 focus:outline-link/30 aria-invalid:border-danger"
      />
      <input type="hidden" name={name} value={date ?? ""} />
      <p
        id={`${id}-hint`}
        className={`text-sm leading-6 ${touched && invalid ? "text-danger" : "text-muted"}`}
      >
        {touched && invalid ? message : "سال / ماه / روز"}
      </p>
    </div>
  );
}
