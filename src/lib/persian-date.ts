const calendar = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", {
  timeZone: "UTC",
  year: "numeric",
  month: "numeric",
  day: "numeric",
});
const dayMilliseconds = 86400000;

export function gregorianDateToPersian(value: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
  const date = new Date(`${value}T12:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) return "";
  const parts = calendar.formatToParts(date);
  const part = (type: string) =>
    parts.find((part) => part.type === type)?.value.padStart(2, "0") ?? "";
  return `${part("year")}/${part("month")}/${part("day")}`;
}

export function persianDateToGregorian(value: string): string | null {
  const normalized = value
    .trim()
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660));
  const match = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/.exec(normalized);
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  if (year < 1000 || year > 9377 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  // Match calendar parts supplied by Intl; impossible dates never roll into another month.
  let first = Math.floor(Date.UTC(year + 620, 0, 1) / dayMilliseconds);
  let last = Math.floor(Date.UTC(year + 623, 0, 1) / dayMilliseconds);
  while (first <= last) {
    const middle = Math.floor((first + last) / 2);
    const date = new Date(middle * dayMilliseconds + dayMilliseconds / 2);
    const parts = calendar.formatToParts(date);
    const number = (key: string) => Number(parts.find((part) => part.type === key)?.value);
    const difference = number("year") - year || number("month") - month || number("day") - day;
    if (difference === 0) {
      const result = date.toISOString().slice(0, 10);
      return /^\d{4}-\d{2}-\d{2}$/.test(result) ? result : null;
    }
    if (difference < 0) first = middle + 1;
    else last = middle - 1;
  }
  return null;
}
