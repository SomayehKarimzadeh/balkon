"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, LoaderCircle, PencilLine } from "lucide-react";
import { useHydrated } from "@/hooks/use-hydrated";
import { ApiError } from "@/services/api-error";
import { userErrorMessage } from "@/lib/user-error-message";
import { adminRoutes } from "../routes";
import { restartAdminLogin, verifyAdminCode } from "../services/auth";
import { normalizeAdminDigits, validateAdminCode } from "./validation";
import { AdminFormError } from "./form-error";

export function AdminOtpForm({
  mobile,
  onRestart,
}: {
  mobile: string;
  onRestart: (message?: string) => void;
}) {
  const router = useRouter();
  const hydrated = useHydrated();
  const [code, setCode] = useState("");
  const [fieldError, setFieldError] = useState<string>();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (hydrated) input.current?.focus();
  }, [hydrated]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hydrated || submitting.current) return;
    const error = validateAdminCode(code);
    setFieldError(error);
    setMessage("");
    if (error) {
      input.current?.focus();
      return;
    }
    submitting.current = true;
    setBusy(true);
    let completed = false;
    try {
      await verifyAdminCode(normalizeAdminDigits(code.trim()));
      setCode("");
      completed = true;
      router.replace(adminRoutes.home);
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError && error.code === "ADMIN_CHALLENGE_EXPIRED") {
        onRestart(error.message);
        return;
      }
      setMessage(
        userErrorMessage(
          error instanceof Error ? error.message : null,
          "تأیید کد انجام نشد؛ دوباره تلاش کنید.",
        ),
      );
      input.current?.focus();
    } finally {
      if (!completed) {
        submitting.current = false;
        setBusy(false);
      }
    }
  }

  async function restart() {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setMessage("");
    try {
      await restartAdminLogin();
      onRestart();
    } catch (error) {
      setMessage(userErrorMessage(error instanceof Error ? error.message : null));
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
      aria-label="تأیید پیامکی ادمین"
      className="mt-6 grid gap-5"
    >
      <div className="rounded-xl bg-info-soft p-4 text-sm leading-7 text-muted">
        کد پیامکی مربوط به این شماره را وارد کنید:{" "}
        <bdi dir="ltr" className="font-bold text-ink">
          {mobile}
        </bdi>
      </div>
      <AdminFormError message={message} />
      <div className="grid gap-2">
        <label htmlFor="admin-code" className="text-base font-semibold text-ink">
          کد تأیید پیامکی
        </label>
        <input
          ref={input}
          id="admin-code"
          name="code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          required
          maxLength={8}
          value={code}
          onChange={(event) => setCode(normalizeAdminDigits(event.target.value))}
          disabled={!hydrated || busy}
          dir="ltr"
          aria-invalid={Boolean(fieldError)}
          aria-describedby={fieldError ? "admin-code-error" : undefined}
          className="min-h-16 w-full min-w-0 rounded-xl border border-line bg-surface px-4 py-3 text-center text-2xl font-bold tracking-[0.3em] text-ink outline-none focus:border-link focus:ring-2 focus:ring-link/20 aria-invalid:border-danger disabled:bg-soft"
        />
        {fieldError && (
          <p id="admin-code-error" className="text-sm leading-7 text-danger">
            {fieldError}
          </p>
        )}
      </div>
      <button
        type="submit"
        disabled={!hydrated || busy}
        className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-base font-bold text-white shadow-sm hover:bg-[#0b2b4c] disabled:cursor-wait disabled:opacity-60"
      >
        {busy ? (
          <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />
        ) : (
          <ArrowLeft size={20} aria-hidden="true" />
        )}
        {busy ? "در حال بررسی…" : "تأیید کد و ورود"}
      </button>
      <button
        type="button"
        onClick={restart}
        disabled={!hydrated || busy}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-3 text-sm font-semibold text-link hover:bg-soft disabled:opacity-60"
      >
        <PencilLine size={18} aria-hidden="true" /> اصلاح اطلاعات یا دریافت کد جدید
      </button>
      <p className="text-sm leading-7 text-muted">
        برای دریافت کد جدید، شماره موبایل و رمز عبور را دوباره تأیید کنید.
      </p>
    </form>
  );
}
