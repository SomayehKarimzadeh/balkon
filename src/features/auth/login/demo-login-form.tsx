"use client";
import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Info, Smartphone } from "lucide-react";
import { useHydrated } from "@/hooks/use-hydrated";
import { RoleSelectionDialog } from "../roles/role-selection-dialog";
import { demoRolePaths } from "../roles/roles";
import { validateMobile } from "../shared/validation";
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
      <div className="flex items-start gap-[9px] [background:var(--surface-soft)] [border:1px_solid_var(--line)] py-[11px] px-[13px] rounded-[8px] text-warning mt-5 text-[10px] leading-[1.9] [&_>_svg]:shrink-0 [&_>_svg]:mt-[2px] [&_strong]:block [&_strong]:text-[11px] [&_strong]:font-semibold">
        <Info size={18} aria-hidden="true" />
        <p>
          <strong>نسخهٔ آزمایشی</strong>بدون دریافت پیامک وارد پیش‌نمایش می‌شوید.
        </p>
      </div>
      <form
        className="flex flex-col gap-[19px] mt-6"
        onSubmit={submit}
        noValidate
        aria-label="ورود نمایشی"
      >
        <div className="flex flex-col gap-2">
          <label htmlFor="demo-mobile" className="text-[12px] font-[550]">
            شماره موبایل
          </label>
          <div className="relative">
            <Smartphone
              size={19}
              className="absolute [inset-inline-start:15px] [top:16px] text-muted [pointer-events:none]"
              aria-hidden="true"
            />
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
              className="w-full h-[52px] rounded-[9px] [border:1px_solid_var(--line)] bg-surface text-ink outline-none transition-[border-color,box-shadow] duration-200 focus:border-[var(--brand-strong)] focus:shadow-[0_0_0_3px_#123b6326] aria-invalid:border-[#bc4949] aria-invalid:focus:shadow-[0_0_0_3px_#bc494915] disabled:bg-[var(--canvas)] placeholder:text-muted placeholder:opacity-100 py-3 pe-11 ps-4 text-[15px] placeholder:text-[13px] placeholder:tracking-[1px] max-[521px]:text-[16px]"
            />
          </div>
          <p id="demo-mobile-help" className="text-muted text-[10px] leading-[1.9]">
            شماره فقط در همین مرورگر بررسی می‌شود.
          </p>
          {error && (
            <p
              id="demo-mobile-error"
              className="text-danger text-[11px] leading-[1.9]"
              role="alert"
            >
              {error}
            </p>
          )}
        </div>
        <button
          className="w-full min-h-[52px] py-3 px-5 flex items-center justify-center gap-[17px] [border:1px_solid_var(--brand)] rounded-[9px] [background:var(--brand)] text-[color:var(--on-brand)] text-[13px] font-semibold [transition:background_0.2s] [&:hover]:[background:var(--brand-hover)] [&:disabled]:[background:var(--surface-soft)] [&:disabled]:[border-color:#e6eaf0] [&:disabled]:text-muted [&:disabled]:cursor-not-allowed"
          type="submit"
          disabled={!hydrated}
        >
          {hydrated ? "ادامه و انتخاب نقش" : "در حال آماده‌سازی فرم…"}
          <ArrowLeft size={18} aria-hidden="true" />
        </button>
        <p className="text-[10px] leading-[1.9] text-muted text-center mt-[-7px] max-[521px]:text-[9px]">
          با دیدن نسخهٔ آزمایشی، حسابی برای شما ساخته نمی‌شود.
        </p>
      </form>
      {selectingRole && (
        <RoleSelectionDialog onConfirm={(role) => router.push(demoRolePaths[role])} />
      )}
    </>
  );
}
