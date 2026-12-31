"use client";
import { useState } from "react";
import { Check } from "lucide-react";
import { AdminCredentialsForm } from "./credentials-form";
import { AdminOtpForm } from "./otp-form";

export function AdminLoginForm({ initialMobile }: { initialMobile?: string }) {
  const [mobile, setMobile] = useState(initialMobile ?? "");
  const [step, setStep] = useState<"credentials" | "otp">(initialMobile ? "otp" : "credentials");
  const [notice, setNotice] = useState("");
  return (
    <>
      <ol
        aria-label="مراحل ورود ادمین"
        className="mt-6 grid grid-cols-2 gap-3 border-b border-line pb-5"
      >
        {[
          { key: "credentials", label: "اطلاعات ورود", number: "۱" },
          { key: "otp", label: "تأیید پیامکی", number: "۲" },
        ].map(({ key, label, number }) => (
          <li
            key={key}
            aria-current={step === key ? "step" : undefined}
            className="flex items-center gap-2 text-sm text-muted aria-current:text-link"
          >
            <span
              className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold ${step === key ? "bg-brand text-white" : "bg-soft text-muted"}`}
            >
              {key === "credentials" && step === "otp" ? (
                <Check size={17} aria-hidden="true" />
              ) : (
                number
              )}
            </span>
            {label}
          </li>
        ))}
      </ol>
      {notice && (
        <p
          role="status"
          className="mt-4 rounded-xl bg-warning-soft p-3 text-sm leading-7 text-warning"
        >
          {notice}
        </p>
      )}
      {step === "credentials" ? (
        <AdminCredentialsForm
          initialMobile={mobile}
          onCodeRequested={(mobile) => {
            setMobile(mobile);
            setNotice("");
            setStep("otp");
          }}
        />
      ) : (
        <AdminOtpForm
          mobile={mobile}
          onRestart={(message) => {
            setNotice(message ?? "");
            setStep("credentials");
          }}
        />
      )}
    </>
  );
}
