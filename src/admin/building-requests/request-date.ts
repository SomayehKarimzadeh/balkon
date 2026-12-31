import { persianDateToGregorian } from "@/lib/persian-date";
import { displayDate } from "@/lib/display-date";
export function requestDate(value: string | null): string | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/.exec(value);
  if (!match) return null;
  const day =
    Number(match[1]) < 1700
      ? persianDateToGregorian(`${match[1]}/${match[2]}/${match[3]}`)
      : `${match[1]}-${match[2]}-${match[3]}`;
  if (!day || !Number.isFinite(Date.parse(day))) return null;
  const time =
    match[4] && Number(match[4]) < 24 && Number(match[5]) < 60
      ? `، ساعت ${match[4]}:${match[5]}`
      : "";
  return (displayDate(day) + time).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
}
