"use client";
import { useRef, useState, type FormEvent } from "react";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import { useHydrated } from "@/hooks/use-hydrated";
import { userErrorMessage } from "@/lib/user-error-message";
import { requestAdminCode } from "../services/auth";
import { normalizeAdminMobile, validateAdminMobile, validateAdminPassword } from "./validation";
import { AdminPasswordInput } from "./password-input";
import { AdminFormError } from "./form-error";

export function AdminCredentialsForm({
  initialMobile,
  onCodeRequested,
}: {
  initialMobile: string;
  onCodeRequested: (mobile: string) => void;
}) {
  const hydrated = useHydrated();
  const [mobile, setMobile] = useState(initialMobile);
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ mobile?: string; password?: string }>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const mobileInput = useRef<HTMLInputElement>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hydrated || submitting.current) return;
    const errors = {
      mobile: validateAdminMobile(mobile),
      password: validateAdminPassword(password),
    };
    setErrors(errors);
    setMessage("");
    if (errors.mobile) {
      mobileInput.current?.focus();
      return;
    }
    if (errors.password) {
      event.currentTarget.querySelector<HTMLInputElement>('[name="password"]')?.focus();
      return;
    }
    submitting.current = true;
    setBusy(true);
    try {
      const normalized = normalizeAdminMobile(mobile);
      await requestAdminCode(normalized, password);
      setPassword("");
      onCodeRequested(normalized);
    } catch (error) {
      setMessage(
        userErrorMessage(
          error instanceof Error ? error.message : null,
          "ارسال کد تأیید انجام نشد؛ دوباره تلاش کنید.",
        ),
      );
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <form
      method="post"
      noValidate
      onSubmit={submit}
      aria-label="اطلاعات ورود ادمین"
      className="mt-6 grid gap-5"
    >
      <AdminFormError message={message} />
      <div className="grid gap-2">
        <label htmlFor="admin-mobile" className="text-base font-semibold text-ink">
          شماره موبایل
        </label>
        <input
          ref={mobileInput}
          id="admin-mobile"
          name="mobile"
          type="tel"
          inputMode="tel"
          autoComplete="username"
          required
          value={mobile}
          onChange={(event) => setMobile(event.target.value)}
          disabled={!hydrated || busy}
          dir="ltr"
          maxLength={24}
          aria-invalid={Boolean(errors.mobile)}
          aria-describedby={errors.mobile ? "admin-mobile-error" : undefined}
          className="min-h-14 w-full min-w-0 rounded-xl border border-line bg-surface px-4 py-3 text-base text-ink outline-none focus:border-link focus:ring-2 focus:ring-link/20 aria-invalid:border-danger disabled:bg-soft"
        />
        {errors.mobile && (
          <p id="admin-mobile-error" className="text-sm leading-7 text-danger">
            {errors.mobile}
          </p>
        )}
      </div>
      <AdminPasswordInput
        value={password}
        onChange={setPassword}
        disabled={!hydrated || busy}
        error={errors.password}
      />
      <button
        type="submit"
        disabled={!hydrated || busy}
        className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 text-base font-bold text-white shadow-sm hover:bg-[#0b2b4c] disabled:cursor-wait disabled:opacity-60"
      >
        {busy ? (
          <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />
        ) : (
          <ArrowLeft size={20} aria-hidden="true" />
        )}
        {busy ? "در حال درخواست کد…" : "دریافت کد تأیید"}
      </button>
      <noscript>
        <p className="text-sm leading-7 text-danger">برای ورود، جاوااسکریپت مرورگر را فعال کنید.</p>
      </noscript>
    </form>
  );
}
