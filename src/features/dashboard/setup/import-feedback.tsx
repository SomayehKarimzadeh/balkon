import { AlertCircle, AlertTriangle, CheckCircle2 } from "lucide-react";
import type { BuildingImportIssue, BuildingImportReview } from "@/types/building-import";
import { countText } from "@/lib/dashboard-metrics";

function IssueList({
  title,
  issues,
  warning = false,
}: {
  title: string;
  issues: BuildingImportIssue[];
  warning?: boolean;
}) {
  if (!issues.length) return null;
  const Icon = warning ? AlertTriangle : AlertCircle;
  return (
    <section
      aria-label={title}
      className={`rounded-xl border p-4 ${warning ? "border-line bg-warning-soft text-warning" : "border-line bg-danger-soft text-danger"}`}
    >
      <h3 className="mb-3 flex items-center gap-2 text-base font-bold">
        <Icon size={20} aria-hidden="true" />
        {title}
        <span className="ms-auto text-sm font-medium">{countText(issues.length)} مورد</span>
      </h3>
      <ul className="m-0 max-h-64 list-none divide-y divide-current/10 overflow-y-auto p-0">
        {issues.map((issue, index) => (
          <li key={`${issue.rowNumber ?? "file"}-${index}`} className="py-2 first:pt-0 last:pb-0">
            {issue.rowNumber !== undefined && (
              <span className="mb-1 inline-flex rounded-lg bg-white/70 px-2 py-0.5 text-sm font-semibold">
                ردیف {countText(issue.rowNumber)}
              </span>
            )}
            <p className="text-sm leading-7 [overflow-wrap:anywhere]">{issue.message}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ImportFeedback({
  review,
  requestErrors = [],
}: {
  review: BuildingImportReview | null;
  requestErrors?: BuildingImportIssue[];
}) {
  return (
    <div className="grid min-w-0 gap-3" aria-live="polite">
      {review && (
        <section
          aria-label="نتیجه بررسی فایل"
          className="rounded-xl border border-line bg-soft p-4"
        >
          <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-link">
            {review.hasErrors ? (
              <AlertCircle size={20} aria-hidden="true" />
            ) : (
              <CheckCircle2 size={20} aria-hidden="true" />
            )}
            فایل بررسی شد
          </h3>
          <p className="mb-3 text-sm leading-7 text-muted">
            {review.hasErrors
              ? "خطاهای فایل را اصلاح و نسخه جدید را ارسال کنید. ثبت نهایی با وجود خطا ممکن نیست."
              : review.hasWarnings
                ? "فایل خطای مسدودکننده ندارد. هشدارها را بخوانید؛ وجود هشدار مانع ادامه نیست."
                : "فایل خطای مسدودکننده ندارد و برای مرحله تأیید آماده است."}
          </p>
          <dl className="grid grid-cols-3 gap-2 text-center">
            {[
              { title: "کل ردیف‌ها", value: review.totalRows },
              { title: "ردیف معتبر", value: review.validRows },
              { title: "ردیف خطادار", value: review.errorRows },
            ].map(({ title, value }) => (
              <div key={title} className="min-w-0 rounded-lg bg-surface px-2 py-3">
                <dt className="text-sm! text-muted">{title}</dt>
                <dd className="mt-1 text-xl font-bold tabular-nums text-link">
                  {countText(value)}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      <IssueList title="خطاهای فایل" issues={[...requestErrors, ...(review?.errors ?? [])]} />
      {review && review.membershipConflictCount > 0 && (
        <p
          role="alert"
          className="rounded-xl border border-line bg-danger-soft p-4 text-sm leading-7 text-danger"
        >
          {countText(review.membershipConflictCount)} تعارض در عضویت ساکنان وجود دارد. پیش از تأیید،
          این موارد باید برطرف شوند.
        </p>
      )}
      {review?.hasErrors &&
        !review.errors.length &&
        !requestErrors.length &&
        review.membershipConflictCount === 0 && (
          <p role="alert" className="rounded-xl bg-danger-soft p-4 text-sm leading-7 text-danger">
            سرویس برای فایل خطا گزارش کرده است. فایل را اصلاح و دوباره ارسال کنید.
          </p>
        )}
      <IssueList title="هشدارهای فایل" issues={review?.warnings ?? []} warning />
    </div>
  );
}
