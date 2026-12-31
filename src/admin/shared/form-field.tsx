"use client";
import type { ComponentProps } from "react";
export function TextField({ label, ...props }: ComponentProps<"input"> & { label: string }) {
  return (
    <label className="grid min-w-0 gap-2 text-sm font-medium text-ink">
      {label}
      <input
        {...props}
        onInvalid={(event) => {
          if (event.currentTarget.validity.valueMissing)
            event.currentTarget.setCustomValidity(`${label} را وارد کنید.`);
          props.onInvalid?.(event);
        }}
        onInput={(event) => {
          event.currentTarget.setCustomValidity("");
          props.onInput?.(event);
        }}
        className="min-h-12 w-full min-w-0 rounded-xl border border-line bg-surface px-3 text-base focus:border-link focus:outline-2 focus:outline-link/30"
      />
    </label>
  );
}
export function SelectField({
  label,
  children,
  ...props
}: ComponentProps<"select"> & { label: string }) {
  return (
    <label className="grid min-w-0 gap-2 text-sm font-medium text-ink">
      <span>{label}</span>
      <select
        {...props}
        onInvalid={(event) => {
          if (event.currentTarget.validity.valueMissing)
            event.currentTarget.setCustomValidity(`${label} را انتخاب کنید.`);
          props.onInvalid?.(event);
        }}
        onChange={(event) => {
          event.currentTarget.setCustomValidity("");
          props.onChange?.(event);
        }}
        aria-label={props["aria-label"] ?? label}
        className="min-h-12 w-full min-w-0 rounded-xl border border-line bg-surface px-3 text-base focus:border-link focus:outline-2 focus:outline-link/30"
      >
        {children}
      </select>
    </label>
  );
}
