"use client";

import { useRef, useState, type FormEvent } from "react";
import { ArrowLeft, Info, KeyRound, MessageSquareText, Smartphone } from "lucide-react";
import { PasswordField } from "./password-field";
import { OtpStep } from "./otp-step";
import { ContextSelectionDialog } from "./context-selection-dialog";
import { normalizeMobile, validateMobile, validatePassword } from "./validation";
import { useLogin } from "@/hooks/use-login";
import { useRequestOtp } from "@/hooks/use-request-otp";
import { useHydrated } from "@/hooks/use-hydrated";
import styles from "./login.module.css";

type LoginMethod = "otp" | "password";
type FormErrors = { mobile?: string; password?: string };

export function LoginForm() {
  const hydrated = useHydrated();
  const [method, setMethod] = useState<LoginMethod>("otp");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [step, setStep] = useState<"mobile" | "code">("mobile");
  const [errors, setErrors] = useState<FormErrors>({});
  const [otpMessage, setOtpMessage] = useState("");
  const [selectingContext, setSelectingContext] = useState(false);
  const mobileRef = useRef<HTMLInputElement>(null);
  const otpRequest = useRequestOtp();
  const passwordLogin = useLogin();
  const busy = otpRequest.isPending || passwordLogin.isPending;

  function changeMethod(nextMethod: LoginMethod) {
    if (method === nextMethod) return;
    setMethod(nextMethod);
    setStep("mobile");
    setPassword("");
    setErrors({});
    otpRequest.reset();
    passwordLogin.reset();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const nextErrors: FormErrors = {
      mobile: validateMobile(mobile),
      password: method === "password" ? validatePassword(password) : undefined,
    };
    setErrors(nextErrors);
    if (nextErrors.mobile) {
      mobileRef.current?.focus();
      return;
    }
    if (nextErrors.password) return;
    const normalizedMobile = normalizeMobile(mobile);
    if (method === "password") {
      passwordLogin.mutate(
        { mobile: normalizedMobile, password },
        {
          onSuccess() {
            setMobile(normalizedMobile);
            setPassword("");
            setSelectingContext(true);
          },
        },
      );
      return;
    }
    otpRequest.mutate(
      { mobile: normalizedMobile },
      {
        onSuccess(response) {
          setMobile(normalizedMobile);
          setOtpMessage(response.message);
          setStep("code");
        },
      },
    );
  }

  function editMobile() {
    setStep("mobile");
    otpRequest.reset();
    window.requestAnimationFrame(() => mobileRef.current?.focus());
  }

  return (
    <>
      <div className={styles.methodSwitch} role="group" aria-label="انتخاب روش ورود">
        <button
          type="button"
          disabled={busy || step === "code"}
          aria-pressed={method === "otp"}
          onClick={() => changeMethod("otp")}
        >
          <MessageSquareText size={18} aria-hidden="true" /> ورود با کد تأیید
        </button>
        <button
          type="button"
          disabled={busy || step === "code"}
          aria-pressed={method === "password"}
          onClick={() => changeMethod("password")}
        >
          <KeyRound size={18} aria-hidden="true" /> ورود با رمز عبور
        </button>
      </div>
      <div className={styles.previewNotice}>
        <Info size={17} aria-hidden="true" />
        <p>
          <strong>{method === "otp" ? "دریافت کد تأیید" : "ورود با رمز عبور"}</strong>
          {method === "otp"
            ? "کد ۶ رقمی را به این شماره پیامک می‌کنیم."
            : "شماره موبایل و رمز عبور حساب خود را وارد کنید."}
        </p>
      </div>
      {step === "code" ? (
        <OtpStep mobile={mobile} onEditMobile={editMobile} initialMessage={otpMessage} />
      ) : (
        <form
          className={styles.form}
          onSubmit={handleSubmit}
          noValidate
          aria-label={method === "otp" ? "ارسال کد تأیید" : "ورود با رمز عبور"}
        >
          <div className={styles.field}>
            <label htmlFor="login-mobile">شماره موبایل</label>
            <div className={styles.inputWrap}>
              <Smartphone size={19} className={styles.inputIcon} aria-hidden="true" />
              <input
                ref={mobileRef}
                id="login-mobile"
                name="mobile"
                type="tel"
                inputMode="tel"
                autoComplete={method === "password" ? "username" : "tel"}
                value={mobile}
                onChange={(event) => {
                  setMobile(event.target.value);
                  setErrors((previous) => ({ ...previous, mobile: undefined }));
                  otpRequest.reset();
                  passwordLogin.reset();
                }}
                placeholder="09123456789"
                maxLength={22}
                required
                disabled={busy}
                dir="ltr"
                aria-invalid={Boolean(errors.mobile)}
                aria-describedby={`mobile-help${errors.mobile ? " mobile-error" : ""}`}
              />
            </div>
            <p id="mobile-help" className={styles.fieldHint}>
              شماره را با ۰۹ شروع کنید. ارقام فارسی و انگلیسی پذیرفته می‌شوند.
            </p>
            {errors.mobile && (
              <p id="mobile-error" className={styles.fieldError}>
                {errors.mobile}
              </p>
            )}
          </div>
          {method === "password" && (
            <PasswordField
              value={password}
              error={errors.password}
              disabled={busy}
              onChange={(value) => {
                setPassword(value);
                setErrors((previous) => ({ ...previous, password: undefined }));
                passwordLogin.reset();
              }}
            />
          )}
          <button
            className={styles.submitButton}
            type="submit"
            disabled={!hydrated || busy}
            aria-busy={busy}
          >
            {!hydrated
              ? "در حال آماده‌سازی فرم…"
              : otpRequest.isPending
                ? "در حال ارسال کد…"
                : passwordLogin.isPending
                  ? "در حال ورود…"
                  : method === "otp"
                    ? "ارسال کد تأیید"
                    : "ورود با رمز عبور"}
            <ArrowLeft size={18} aria-hidden="true" />
          </button>
          <p className={styles.formHint}>
            {method === "otp"
              ? "کد ورود را در اختیار دیگران نگذارید."
              : "اگر از دستگاه مشترک استفاده می‌کنید، در پایان از حساب خارج شوید."}
          </p>
          {(otpRequest.error || passwordLogin.error) && (
            <p className={styles.fieldError} role="alert">
              {otpRequest.error?.message ?? passwordLogin.error?.message}
            </p>
          )}
        </form>
      )}
      {selectingContext && <ContextSelectionDialog />}
    </>
  );
}
