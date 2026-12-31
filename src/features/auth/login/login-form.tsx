"use client";
import { useRef, useState, type FormEvent } from "react";
import { ArrowLeft, Info, KeyRound, MessageSquareText, Smartphone } from "lucide-react";
import { PasswordField } from "./password-field";
import { OtpStep } from "../otp/otp-step";
import { ContextSelectionDialog } from "../contexts/context-selection-dialog";
import { normalizeMobile, validateMobile, validatePassword } from "../shared/validation";
import { useLogin } from "@/hooks/use-login";
import { useRequestOtp } from "@/hooks/use-request-otp";
import { useHydrated } from "@/hooks/use-hydrated";
type LoginMethod = "otp" | "password";
type FormErrors = {
  mobile?: string;
  password?: string;
};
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
      <div
        role="group"
        aria-label="انتخاب روش ورود"
        className="mt-[26px] grid grid-cols-2 gap-[5px] rounded-[10px] border border-[var(--line)] bg-[var(--brand-soft)] p-[5px] max-[521px]:mt-[21px]"
      >
        <button
          type="button"
          disabled={busy || step === "code"}
          aria-pressed={method === "otp"}
          onClick={() => changeMethod("otp")}
          className="flex items-center justify-center gap-2 rounded-[7px] border border-transparent bg-transparent px-[6px] py-[11px] text-[11px] font-[550] text-muted aria-pressed:border-[var(--brand-border)] aria-pressed:bg-surface aria-pressed:text-[var(--brand-deep)] aria-pressed:shadow-[0_2px_6px_#0b2b4c08] disabled:cursor-not-allowed max-[521px]:gap-[6px] max-[521px]:text-[10px] max-[521px]:[&_svg]:size-[15px] max-[521px]:[&_svg]:shrink-0"
        >
          <MessageSquareText size={18} aria-hidden="true" /> ورود با کد تأیید
        </button>
        <button
          type="button"
          disabled={busy || step === "code"}
          aria-pressed={method === "password"}
          onClick={() => changeMethod("password")}
          className="flex items-center justify-center gap-2 rounded-[7px] border border-transparent bg-transparent px-[6px] py-[11px] text-[11px] font-[550] text-muted aria-pressed:border-[var(--brand-border)] aria-pressed:bg-surface aria-pressed:text-[var(--brand-deep)] aria-pressed:shadow-[0_2px_6px_#0b2b4c08] disabled:cursor-not-allowed max-[521px]:gap-[6px] max-[521px]:text-[10px] max-[521px]:[&_svg]:size-[15px] max-[521px]:[&_svg]:shrink-0"
        >
          <KeyRound size={18} aria-hidden="true" /> ورود با رمز عبور
        </button>
      </div>
      <div className="flex items-start gap-[9px] [background:var(--surface-soft)] [border:1px_solid_var(--line)] py-[11px] px-[13px] rounded-[8px] text-warning mt-5 text-[10px] leading-[1.9] [&_>_svg]:shrink-0 [&_>_svg]:mt-[2px] [&_strong]:block [&_strong]:text-[11px] [&_strong]:font-semibold">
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
          className="flex flex-col gap-[19px] mt-6"
          onSubmit={handleSubmit}
          noValidate
          aria-label={method === "otp" ? "ارسال کد تأیید" : "ورود با رمز عبور"}
        >
          <div className="flex flex-col gap-2">
            <label htmlFor="login-mobile" className="text-[12px] font-[550]">
              شماره موبایل
            </label>
            <div className="relative">
              <Smartphone
                size={19}
                className="absolute [inset-inline-start:15px] [top:16px] text-muted [pointer-events:none]"
                aria-hidden="true"
              />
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
                className="w-full h-[52px] rounded-[9px] [border:1px_solid_var(--line)] bg-surface text-ink outline-none transition-[border-color,box-shadow] duration-200 focus:border-[var(--brand-strong)] focus:shadow-[0_0_0_3px_#123b6326] aria-invalid:border-[#bc4949] aria-invalid:focus:shadow-[0_0_0_3px_#bc494915] disabled:bg-[var(--canvas)] placeholder:text-muted placeholder:opacity-100 py-3 pe-11 ps-4 text-[15px] placeholder:text-[13px] placeholder:tracking-[1px] max-[521px]:text-[16px]"
              />
            </div>
            <p id="mobile-help" className="text-muted text-[10px] leading-[1.9]">
              شماره را با ۰۹ شروع کنید. ارقام فارسی و انگلیسی پذیرفته می‌شوند.
            </p>
            {errors.mobile && (
              <p id="mobile-error" className="text-danger text-[11px] leading-[1.9]">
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
            className="w-full min-h-[52px] py-3 px-5 flex items-center justify-center gap-[17px] [border:1px_solid_var(--brand)] rounded-[9px] [background:var(--brand)] text-[color:var(--on-brand)] text-[13px] font-semibold [transition:background_0.2s] [&:hover]:[background:var(--brand-hover)] [&:disabled]:[background:var(--surface-soft)] [&:disabled]:[border-color:#e6eaf0] [&:disabled]:text-muted [&:disabled]:cursor-not-allowed"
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
          <p className="text-[10px] leading-[1.9] text-muted text-center mt-[-7px] max-[521px]:text-[9px]">
            {method === "otp"
              ? "کد ورود را در اختیار دیگران نگذارید."
              : "اگر از دستگاه مشترک استفاده می‌کنید، در پایان از حساب خارج شوید."}
          </p>
          {(otpRequest.error || passwordLogin.error) && (
            <p className="text-danger text-[11px] leading-[1.9]" role="alert">
              {otpRequest.error?.message ?? passwordLogin.error?.message}
            </p>
          )}
        </form>
      )}
      {selectingContext && <ContextSelectionDialog />}
    </>
  );
}
