"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, PencilLine, RotateCcw, ShieldCheck } from "lucide-react";
import { normalizeDigits, OTP_LENGTH, RESEND_SECONDS, validateOtp } from "./validation";
import { useRequestOtp } from "@/hooks/use-request-otp";
import { useVerifyOtp } from "@/hooks/use-verify-otp";
import { ApiError } from "@/services/api-error";
import { ContextSelectionDialog } from "./context-selection-dialog";
import styles from "./login.module.css";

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
      <form className={styles.form} noValidate onSubmit={handleSubmit} aria-label="ورود کد تأیید">
        <div className={styles.otpHeading}>
          <span className={styles.stepIcon}>
            <ShieldCheck size={23} aria-hidden="true" />
          </span>
          <div>
            <h2>کد تأیید را وارد کنید</h2>
            <p>
              شماره موبایل: <bdi dir="ltr">{mobile}</bdi>
            </p>
          </div>
        </div>
        <button type="button" className={styles.textButton} onClick={onEditMobile} disabled={busy}>
          <PencilLine size={15} aria-hidden="true" /> اصلاح شماره موبایل
        </button>
        <div className={styles.field}>
          <label htmlFor="login-otp">کد تأیید ۶ رقمی</label>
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
            className={styles.otpInput}
          />
          <p id="otp-help" className={styles.fieldHint}>
            {code.length === OTP_LENGTH
              ? "کد کامل است. برای ورود، آن را تأیید کنید."
              : (OTP_LENGTH - code.length).toLocaleString("fa-IR") + " رقم باقی مانده است."}
          </p>
          {verification.error && (
            <p id="otp-error" className={styles.fieldError} role="alert">
              {verification.error.message}
            </p>
          )}
        </div>
        <button
          type="submit"
          className={styles.submitButton}
          disabled={busy || !validCode || userNotFound}
          aria-busy={verification.isPending}
          aria-describedby="otp-help"
        >
          {verification.isPending ? "در حال تأیید…" : "تأیید کد و ورود"}{" "}
          <ArrowLeft size={18} aria-hidden="true" />
        </button>
        <div className={styles.resendRow}>
          <span role="timer" aria-live="off">
            {remaining > 0
              ? `${remaining.toLocaleString("fa-IR")} ثانیه تا ارسال مجدد`
              : "کد را دریافت نکردید؟"}
          </span>
          <button
            type="button"
            onClick={handleResend}
            disabled={remaining > 0 || busy || userNotFound}
            className={styles.textButton}
          >
            <RotateCcw size={15} aria-hidden="true" />{" "}
            {otpRequest.isPending ? "در حال ارسال…" : "ارسال مجدد کد"}
          </button>
        </div>
        <div className={styles.status} role="status" aria-live="polite">
          {status}
        </div>
        {otpRequest.error && (
          <p className={styles.fieldError} role="alert">
            {otpRequest.error.message}
          </p>
        )}
      </form>
      {verified && <ContextSelectionDialog />}
    </>
  );
}
