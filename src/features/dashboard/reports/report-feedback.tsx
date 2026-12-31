import { RefreshCw } from "lucide-react";

export const reportCardClasses =
  "min-w-0 rounded-[22px] border border-line bg-surface p-4 text-link sm:p-6";
export const reportActionClasses =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 py-2 text-base font-semibold text-link hover:bg-soft";

export function ReportFailure({ retry }: { retry: () => void }) {
  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-warning-soft p-4 text-warning"
    >
      <p>اطلاعات دریافت نشد؛ وضعیت فعلی نامشخص است.</p>
      <button type="button" className={reportActionClasses} onClick={retry}>
        <RefreshCw size={17} aria-hidden="true" />
        تلاش دوباره
      </button>
    </div>
  );
}
