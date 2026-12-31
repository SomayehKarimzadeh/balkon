const fallbackMessage = "انجام درخواست ممکن نشد؛ دوباره تلاش کنید.";
const internalCode = /\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+\b/;
const diagnosticDetails =
  /\b(?:SQLSTATE|TypeError|ReferenceError|SyntaxError|Exception|Stack trace)\b|\/api\/v\d+\//i;
const persianLetter = /[\u0621-\u063A\u0641-\u064A\u067E\u0686\u0698\u06A9\u06AF\u06CC]/u;

/** Only localized explanations belong in a form; codes remain separate metadata. */
export function userErrorText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const message = value.trim();
  if (!persianLetter.test(message) || internalCode.test(message) || diagnosticDetails.test(message))
    return null;
  return message;
}

export function userErrorMessage(value: unknown, fallback = fallbackMessage): string {
  return userErrorText(value) ?? fallback;
}
