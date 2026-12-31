export function normalizeAdminDigits(value: string) {
  return value
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660));
}

export function normalizeAdminMobile(value: string) {
  return normalizeAdminDigits(value)
    .trim()
    .replace(/[\s()-]/g, "")
    .replace(/^(?:\+98|0098|98)(?=9)/, "0");
}

export function validateAdminMobile(value: string) {
  if (!/^09\d{9}$/.test(normalizeAdminMobile(value))) return "شماره موبایل معتبر خود را وارد کنید.";
}

export function validateAdminPassword(value: string) {
  if (!value) return "رمز عبور خود را وارد کنید.";
  if (value.length > 512) return "رمز عبور بیش از حد طولانی است.";
}

export function validateAdminCode(value: string) {
  // The admin example has five digits; it does not use the building user's six-digit rule.
  if (!/^\d{4,8}$/.test(normalizeAdminDigits(value.trim())))
    return "کد پیامکی را به‌صورت عدد و کامل وارد کنید.";
}
