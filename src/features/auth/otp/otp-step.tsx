"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, PencilLine, RotateCcw, ShieldCheck } from "lucide-react";
import { normalizeDigits, OTP_LENGTH, RESEND_SECONDS, validateOtp } from "../shared/validation";
import { useRequestOtp } from "@/hooks/use-request-otp";
import { useVerifyOtp } from "@/hooks/use-verify-otp";
import { ApiError } from "@/services/api-error";
import { ContextSelectionDialog } from "../contexts/context-selection-dialog";
type OtpStepProps = {
  mobile: string;
  onEditMobile: () => void;
  initialMessage: string;
};
export function OtpStep({ mobile, onEditMobile, initialMessage }: OtpStepProps) {
  const [code, setCode] = useState("");
  const [status, setStatus] = useState(initialMessage);
  const otpRequest = useRequestOtp();
  const verification = useVerifyOtp();
  const [verified, setVerified] = useState(false);
  const busy = otpRequest.isPending || verification.isPending || verified;
  const validCode = !validateOtp(code);
  const userNotFound =
    verification.error instanceof ApiError && verification.error.code === "USER_NOT_FOUND";
  const [remaining, setRemaining] = useState(RESEND_SECONDS);
  const [resendCount, setResendCount] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    inputRef.current?.focus();
  }, []);
  useEffect(() => {
    if (verification.error instanceof ApiError && verification.error.status === 401) {
      inputRef.current?.focus();
    }
  }, [verification.error]);
  // UI-only countdown. Real resend limits must be enforced by the future backend.
  useEffect(() => {
    const deadline = Date.now() + RESEND_SECONDS * 1000;
    const timer = window.setInterval(() => {
      const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(seconds);
      if (seconds === 0) window.clearInterval(timer);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCount]);
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !validCode || userNotFound) return;
    setStatus("");
    otpRequest.reset();
    verification.mutate(
      { mobile, code },
      {
        onSuccess(response) {
          setStatus(response.message);
          setVerified(true);
        },
        onError(error) {
          if (error instanceof ApiError && error.status === 401) setCode("");
        },
      },
    );
  }
  function handleResend() {
    if (remaining > 0 || busy || userNotFound) return;
    verification.reset();
    otpRequest.mutate(
      { mobile },
      {
        onSuccess(response) {
          setRemaining(RESEND_SECONDS);
          setResendCount((count) => count + 1);
          setCode("");
          setStatus(response.message);
          inputRef.current?.focus();
        },
      },
    );
  }
  return (
    <>
      <form
        className="flex flex-col gap-[19px] mt-6"
        noValidate
        onSubmit={handleSubmit}
        aria-label="ورود کد تأیید"
      >
        <div className="flex items-center gap-[11px] [&_h2]:text-[17px] [&_h2]:tracking-[-0.2px] [&_h2]:[font-weight:650] [&_p]:text-[11px] [&_p]:text-muted [&_p]:mt-1 [&_bdi]:text-ink [&_bdi]:[font-weight:550]">
          <span className="w-[44px] h-[44px] rounded-[10px] text-[color:var(--brand-strong)] [background:var(--brand-soft)] grid place-items-center shrink-0">
            <ShieldCheck size={23} aria-hidden="true" />
          </span>
          <div>
            <h2>کد تأیید را وارد کنید</h2>
            <p>
              شماره موبایل: <bdi dir="ltr">{mobile}</bdi>
            </p>
          </div>
        </div>
        <button
          type="button"
          className="ui-login-textButton inline-flex items-center justify-center [align-self:flex-start] gap-[7px] text-[11px] font-medium text-[color:var(--brand-strong)] [background:transparent] border-0 rounded-[4px] min-h-[35px] py-1 px-0 [&:hover:not(:disabled)]:text-[color:var(--brand-deep)] [&:hover:not(:disabled)]:underline [&:hover:not(:disabled)]:[text-underline-offset:5px] [&:disabled]:text-muted [&:disabled]:cursor-not-allowed"
          onClick={onEditMobile}
          disabled={busy}
        >
          <PencilLine size={15} aria-hidden="true" /> اصلاح شماره موبایل
        </button>
        <div className="flex flex-col gap-2">
          <label htmlFor="login-otp" className="text-[12px] font-[550]">
            کد تأیید ۶ رقمی
          </label>
          <input
            ref={inputRef}
            id="login-otp"
            name="otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={code}
            onChange={(event) => {
              setCode(normalizeDigits(event.target.value).replace(/\D/g, "").slice(0, OTP_LENGTH));
              verification.reset();
            }}
            maxLength={OTP_LENGTH}
            placeholder="------"
            dir="ltr"
            required
            disabled={busy || userNotFound}
            aria-invalid={Boolean(verification.error)}
            aria-describedby={`otp-help${verification.error ? " otp-error" : ""}`}
            className="w-full h-[52px] rounded-[9px] [border:1px_solid_var(--line)] bg-white text-ink outline-none transition-[border-color,box-shadow] duration-200 focus:border-[var(--brand-strong)] focus:shadow-[0_0_0_3px_#123b6326] aria-invalid:border-[#bc4949] aria-invalid:focus:shadow-[0_0_0_3px_#bc494915] disabled:bg-[var(--canvas)] placeholder:text-[#78879a] placeholder:opacity-100 p-3 text-center text-[23px] font-[550] tracking-[12px] placeholder:text-[20px] placeholder:tracking-[12px]"
          />
          <p id="otp-help" className="text-muted text-[10px] leading-[1.9]">
            {code.length === OTP_LENGTH
              ? "کد کامل است. برای ورود، آن را تأیید کنید."
              : (OTP_LENGTH - code.length).toLocaleString("fa-IR") + " رقم باقی مانده است."}
          </p>
          {verification.error && (
            <p
              id="otp-error"
              className="text-[color:#ae3434] text-[11px] leading-[1.9]"
              role="alert"
            >
              {verification.error.message}
            </p>
          )}
        </div>
        <button
          type="submit"
          className="w-full min-h-[52px] py-3 px-5 flex items-center justify-center gap-[17px] [border:1px_solid_var(--brand)] rounded-[9px] [background:var(--brand)] text-[color:var(--on-brand)] text-[13px] font-semibold [transition:background_0.2s] [&:hover]:[background:var(--brand-hover)] [&:disabled]:[background:#e6eaf0] [&:disabled]:[border-color:#e6eaf0] [&:disabled]:text-muted [&:disabled]:cursor-not-allowed"
          disabled={busy || !validCode || userNotFound}
          aria-busy={verification.isPending}
          aria-describedby="otp-help"
        >
          {verification.isPending ? "در حال تأیید…" : "تأیید کد و ورود"}{" "}
          <ArrowLeft size={18} aria-hidden="true" />
        </button>
        <div className="flex justify-between items-center gap-3 mt-[-8px] [&_>_span]:text-muted [&_>_span]:text-[10px] max-[521px]:gap-2 max-[521px]:[&_>_span]:text-[9px] max-[521px]:[&_.ui-login-textButton]:text-[10px]">
          <span role="timer" aria-live="off">
            {remaining > 0
              ? `${remaining.toLocaleString("fa-IR")} \u062B\u0627\u0646\u06CC\u0647 \u062A\u0627 \u0627\u0631\u0633\u0627\u0644 \u0645\u062C\u062F\u062F`
              : "کد را دریافت نکردید؟"}
          </span>
          <button
            type="button"
            onClick={handleResend}
            disabled={remaining > 0 || busy || userNotFound}
            className="ui-login-textButton inline-flex items-center justify-center [align-self:flex-start] gap-[7px] text-[11px] font-medium text-[color:var(--brand-strong)] [background:transparent] border-0 rounded-[4px] min-h-[35px] py-1 px-0 [&:hover:not(:disabled)]:text-[color:var(--brand-deep)] [&:hover:not(:disabled)]:underline [&:hover:not(:disabled)]:[text-underline-offset:5px] [&:disabled]:text-muted [&:disabled]:cursor-not-allowed"
          >
            <RotateCcw size={15} aria-hidden="true" />{" "}
            {otpRequest.isPending ? "در حال ارسال…" : "ارسال مجدد کد"}
          </button>
        </div>
        <div
          className="text-[color:var(--brand-deep)] text-[12px] leading-[2] [&:not(:empty)]:[border:1px_solid_var(--brand-border)] [&:not(:empty)]:[background:var(--brand-soft)] [&:not(:empty)]:p-3 [&:not(:empty)]:rounded-[8px] [&:empty]:hidden"
          role="status"
          aria-live="polite"
        >
          {status}
        </div>
        {otpRequest.error && (
          <p className="text-[color:#ae3434] text-[11px] leading-[1.9]" role="alert">
            {otpRequest.error.message}
          </p>
        )}
      </form>
      {verified && <ContextSelectionDialog />}
    </>
  );
}
