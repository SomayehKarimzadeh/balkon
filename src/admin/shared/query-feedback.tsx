import { CircleAlert, RefreshCw } from "lucide-react";
import { userErrorMessage } from "@/lib/user-error-message";
export function QueryError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <section
      role="alert"
      aria-label="خطای دریافت اطلاعات"
      className="rounded-2xl border border-danger/20 bg-danger-soft p-5 text-danger"
    >
      <p className="flex items-start gap-2 text-base leading-8">
        <CircleAlert size={22} className="mt-1 shrink-0" aria-hidden="true" />
        {userErrorMessage(error.message)}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-3 flex min-h-12 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-bold text-link"
      >
        <RefreshCw size={18} aria-hidden="true" />
        تلاش دوباره
      </button>
    </section>
  );
}
