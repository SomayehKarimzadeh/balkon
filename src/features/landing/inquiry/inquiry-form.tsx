"use client";
import { useRef, useState, type ComponentProps, type FormEvent } from "react";
import { Building2, CheckCircle2, LoaderCircle, Send } from "lucide-react";
import { normalizeMobile, validateMobile } from "@/features/auth/shared/validation";
import { userErrorMessage } from "@/lib/user-error-message";
import { useHydrated } from "@/hooks/use-hydrated";
import { submitBuildingInquiry } from "./submit-inquiry";

function ContactField({ label, ...input }: ComponentProps<"input"> & { label: string }) {
  return (
    <label className="grid min-w-0 gap-2 text-base font-medium text-link">
      {label}
      <input
        {...input}
        className="min-h-[52px] w-full min-w-0 rounded-xl border border-line bg-surface px-3 text-right text-base font-normal placeholder:text-muted focus:border-brand focus:outline-2 focus:outline-offset-2 focus:outline-brand"
      />
    </label>
  );
}

export function InquiryForm() {
  const hydrated = useHydrated();
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hydrated || pending.current) return;
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "").trim();
    const mobile = normalizeMobile(text("mobile"));
    const invalidMobile = validateMobile(mobile);
    setError("");
    if (invalidMobile) {
      setError(invalidMobile);
      event.currentTarget.querySelector<HTMLInputElement>('[name="mobile"]')?.focus();
      return;
    }
    pending.current = true;
    setBusy(true);
    try {
      await submitBuildingInquiry({
        fullName: text("fullName"),
        mobile,
        building: text("building"),
        position: text("position"),
        address: text("address"),
        requestForAdvice: data.get("requestForAdvice") === "on",
      });
      setSubmitted(true);
    } catch (error) {
      setError(userErrorMessage(error instanceof Error ? error.message : null));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return (
    <div className="min-w-0 rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-7">
      {submitted ? (
        <div role="status" className="grid justify-items-center gap-4 py-10 text-center">
          <CheckCircle2 size={48} className="text-success" aria-hidden="true" />
          <h3 className="text-xl font-bold text-link">درخواست شما ثبت شد</h3>
          <p className="text-base leading-8 text-muted">
            درخواست راه‌اندازی ساختمان در انتظار بررسی است. نیازی به ارسال دوباره نیست.
          </p>
        </div>
      ) : (
        <form aria-label="درخواست راه‌اندازی ساختمان" onSubmit={submit} aria-busy={busy}>
          <div className="mb-6 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-link">اطلاعات ساختمان و راه تماس</h3>
              <p className="mt-1 text-sm leading-7 text-muted">
                تکمیل فرم فقط چند دقیقه زمان می‌برد.
              </p>
            </div>
            <Building2 size={27} className="shrink-0 text-warning" aria-hidden="true" />
          </div>
          <fieldset disabled={!hydrated || busy} className="grid min-w-0 gap-4 sm:grid-cols-2">
            <ContactField
              label="نام و نام خانوادگی"
              name="fullName"
              autoComplete="name"
              placeholder="نام فرد پاسخ‌گو"
              maxLength={50}
              required
            />
            <ContactField
              label="شماره موبایل"
              name="mobile"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              placeholder="۰۹۱۲۳۴۵۶۷۸۹"
              maxLength={24}
              required
            />
            <ContactField
              label="نام ساختمان"
              name="building"
              autoComplete="organization"
              placeholder="مثلاً ساختمان بهار"
              maxLength={100}
              required
            />
            <label className="grid min-w-0 gap-2 text-base font-medium text-link">
              نقش شما در ساختمان
              <select
                name="position"
                aria-label="نقش شما در ساختمان"
                defaultValue=""
                className="min-h-[52px] w-full min-w-0 rounded-xl border border-line bg-surface px-3 text-base focus:outline-2 focus:outline-offset-2 focus:outline-brand"
              >
                <option value="">انتخاب کنید (اختیاری)</option>
                {["مدیر ساختمان", "عضو هیئت‌مدیره", "مالک", "ساکن", "سایر"].map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid min-w-0 gap-2 text-base font-medium text-link sm:col-span-2">
              نشانی ساختمان (اختیاری)
              <textarea
                name="address"
                autoComplete="street-address"
                rows={3}
                maxLength={300}
                placeholder="شهر، خیابان و نشانی ساختمان"
                className="w-full min-w-0 resize-y rounded-xl border border-line bg-surface px-3 py-3 text-base placeholder:text-muted focus:outline-2 focus:outline-offset-2 focus:outline-brand"
              />
            </label>
            <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl bg-soft p-3 text-base leading-8 text-link sm:col-span-2">
              <input
                name="requestForAdvice"
                type="checkbox"
                className="size-5 shrink-0 accent-brand"
              />
              برای راه‌اندازی ساختمان، درخواست مشاوره دارم
            </label>
          </fieldset>
          {error && (
            <p
              role="alert"
              className="mt-4 rounded-xl bg-danger-soft p-4 text-base leading-8 text-danger"
            >
              {error}
            </p>
          )}
          <div className="mt-6 border-t border-line pt-5">
            <button
              type="submit"
              disabled={!hydrated || busy}
              className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-base font-bold text-white shadow-sm transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand disabled:cursor-wait disabled:opacity-70"
            >
              {busy ? (
                <LoaderCircle
                  size={20}
                  className="animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
              ) : (
                <Send size={20} aria-hidden="true" />
              )}
              {busy ? "در حال ارسال درخواست…" : "ارسال درخواست"}
            </button>
            <p className="mt-3 text-center text-sm leading-7 text-muted">
              بدون نیاز به ورود؛ برای بررسی درخواست با شماره‌ای که وارد کرده‌اید ارتباط می‌گیریم.
            </p>
          </div>
        </form>
      )}
    </div>
  );
}
