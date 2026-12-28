export function normalizeDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660));
}

// Normalize familiar Iranian formats without silently removing invalid letters.
export function normalizeMobile(value: string): string {
  return normalizeDigits(value)
    .trim()
    .replace(/[\s()-]/g, "")
    .replace(/^(?:\+98|0098|98)(?=9)/, "0");
}

export function validateMobile(value: string): string | undefined {
  if (!value.trim()) return "شماره موبایل خود را وارد کنید.";
  if (!/^09\d{9}$/.test(normalizeMobile(value)))
    return "شماره موبایل معتبر وارد کنید؛ مانند 09123456789.";
}

export const OTP_LENGTH = 6;
export const RESEND_SECONDS = 60;

export function validatePassword(value: string): string | undefined {
  if (!value) return "رمز عبور را وارد کنید.";
}

export function validateOtp(value: string): string | undefined {
  if (!value.trim()) return "کد تأیید را وارد کنید.";
  if (!new RegExp(`^\\d{${OTP_LENGTH}}$`).test(normalizeDigits(value.trim())))
    return "کد تأیید باید ۶ رقم باشد.";
}
