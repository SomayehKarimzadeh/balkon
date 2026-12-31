"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { roleLabel, type ContextState, type SelectedContext } from "@/types/building-context";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Building2, Users, Search, X, House, UserRound } from "lucide-react";
import { routes } from "@/config/routes";
import { useBuildingContexts, useSelectBuildingContext } from "@/hooks/use-building-contexts";
import { ApiError } from "@/services/api-error";
import { LogoutButton } from "../logout/logout-dialog";
import { normalizeDigits } from "../shared/validation";
function searchable(value: string) {
  return normalizeDigits(value)
    .replaceAll("ي", "ی")
    .replaceAll("ك", "ک")
    .toLowerCase()
    .replace(/[\s\u200c]+/g, "");
}
export function ContextSelectionDialog({
  initialData,
  onSelected,
  onClose,
}: {
  initialData?: ContextState;
  onSelected?: (data: SelectedContext) => void;
  onClose?: () => void;
} = {}) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selectedCode, setSelectedCode] = useState("");
  const [notice, setNotice] = useState("");
  const contexts = useBuildingContexts(initialData);
  const selection = useSelectBuildingContext();
  const choices = contexts.data?.availableContexts ?? [];
  const active = contexts.data?.selectedContext;
  const resumeMode = !onClose && !selection.isError && active?.mode;
  useEffect(() => {
    if (resumeMode)
      router.replace(routes.panel(resumeMode === "MANAGEMENT" ? "manager" : "resident"));
  }, [resumeMode, router]);
  const [query, setQuery] = useState("");
  const term = searchable(query);
  const filtered = choices.filter((item) => searchable(item.displayName).includes(term));
  const selected = filtered.find((context) => context.contextCode === selectedCode);
  const error = selection.error ?? contexts.error;
  const unauthorized = error instanceof ApiError && error.status === 401;
  useEffect(() => {
    if (resumeMode) return;
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, [resumeMode]);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      !selected ||
      selection.isPending ||
      selection.isSuccess ||
      contexts.isFetching ||
      contexts.isError
    )
      return;
    setNotice("");
    // Send the original contextCode from GET /contexts, never the role label or contextId.
    selection.mutate(selected.contextCode, {
      onError(error) {
        if (error instanceof ApiError && (error.status === 403 || error.status === 422)) {
          setSelectedCode("");
          setQuery("");
          void contexts.refetch();
        }
      },
      onSuccess(response) {
        const selectedContext = response.selectedContext;
        if (!selectedContext) {
          setSelectedCode("");
          setQuery("");
          setNotice("انتخاب شما ذخیره نشد. لطفاً دوباره ساختمان و نقش را انتخاب کنید.");
          selection.reset();
          void contexts.refetch();
          return;
        }
        const target = routes.panel(selectedContext.mode === "MANAGEMENT" ? "manager" : "resident");
        onSelected?.({ ...response, selectedContext });
        if (window.location.pathname === target) router.refresh();
        else router.replace(target);
      },
    });
  }
  if (resumeMode) return <p role="status">در حال ورود به ساختمان…</p>;
  return (
    <dialog
      ref={dialogRef}
      className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-dvh w-full max-w-none overflow-y-auto overscroll-contain rounded-t-3xl border border-[var(--line)] bg-surface text-ink shadow-2xl backdrop:bg-slate-950/60 sm:inset-0 sm:m-auto sm:max-h-[96dvh] sm:max-w-lg sm:rounded-2xl"
      aria-labelledby="context-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!selection.isPending) onClose?.();
      }}
    >
      <form
        className="flex max-h-[calc(100dvh-4px)] min-w-0 flex-col gap-2 px-3 pt-2 pb-[max(4px,env(safe-area-inset-bottom))] sm:max-h-[calc(96dvh-4px)] sm:px-5 sm:pt-3"
        onSubmit={submit}
      >
        <div className="flex shrink-0 items-center justify-between gap-2">
          <h2 className="text-base font-bold sm:text-lg" id="context-title">
            انتخاب ساختمان و نقش
          </h2>
          {onClose ? (
            <button
              type="button"
              aria-label="انصراف"
              disabled={selection.isPending}
              onClick={onClose}
              className="grid size-11 place-items-center rounded-full text-muted hover:bg-soft"
            >
              <X size={20} />
            </button>
          ) : (
            <span className="grid h-11 place-items-center text-xs text-muted">
              {choices.length > 0 && choices.length.toLocaleString("fa-IR") + " گزینه"}
            </span>
          )}
        </div>
        {choices.length > 4 && (
          <label className="flex min-h-11 shrink-0 items-center gap-2 rounded-xl border border-line bg-soft px-3 text-muted focus-within:border-brand">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              aria-label="جست‌وجوی ساختمان یا واحد"
              placeholder="نام ساختمان یا شماره واحد"
              className="min-w-0 flex-1 text-base! text-ink outline-none!"
              value={query}
              disabled={selection.isPending}
              onChange={(event) => {
                setQuery(event.target.value);
                setSelectedCode("");
              }}
            />
          </label>
        )}
        {contexts.isPending ? (
          <p role="status" className="text-muted text-[11px] leading-[2] [&:not(:empty)]:mt-3">
            در حال دریافت ساختمان‌ها…
          </p>
        ) : null}
        {contexts.isSuccess && choices.length === 0 && (
          <p className="text-muted [background:var(--canvas)] [border:1px_solid_var(--line)] rounded-[8px] py-[11px] px-3 text-[10px] leading-[2] mt-5">
            هنوز عضو هیچ ساختمانی نیستید. اگر انتظار دارید ساختمانی اینجا باشد، از مدیر ساختمان
            بخواهید عضویت شما را بررسی کند.
          </p>
        )}
        {contexts.isSuccess && choices.length > 0 && (
          <div className="min-h-16 overflow-y-auto overscroll-contain [scrollbar-width:thin]">
            <fieldset
              className="grid min-w-0 grid-cols-1 gap-1.5 p-1"
              disabled={contexts.isFetching || selection.isPending || selection.isSuccess}
            >
              <legend className="sr-only">ساختمان‌های قابل انتخاب</legend>
              {!filtered.length && (
                <p role="status" className="py-3 text-center text-sm text-muted">
                  نتیجه‌ای پیدا نشد. نام کوتاه‌تر یا شماره واحد را امتحان کنید.
                </p>
              )}
              {filtered.map((context) => {
                const Icon = context.mode === "MANAGEMENT" ? Building2 : Users;
                return (
                  <label
                    className="flex min-h-14 min-w-0 cursor-pointer items-center gap-2 rounded-xl border border-[var(--line)] px-2 py-1.5 has-checked:border-brand has-checked:bg-[var(--brand-soft)] has-checked:ring-1 has-checked:ring-brand focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand sm:gap-3 sm:px-3"
                    key={context.contextCode}
                  >
                    <input
                      className="order-last size-[18px] shrink-0 accent-brand"
                      type="radio"
                      name="building-context"
                      value={context.contextCode}
                      checked={selectedCode === context.contextCode}
                      onChange={() => {
                        setNotice("");
                        setSelectedCode(context.contextCode);
                        selection.reset();
                      }}
                      required
                    />
                    <span className="hidden size-9 shrink-0 place-items-center rounded-xl bg-[var(--brand-soft)] text-link min-[360px]:grid">
                      <Icon size={19} aria-hidden="true" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col text-sm leading-5 [overflow-wrap:anywhere] [&>span]:text-xs [&>span]:text-muted">
                      <strong>{context.displayName}</strong>
                      {active?.contextCode === context.contextCode && (
                        <small className="text-success">هم‌اکنون فعال</small>
                      )}
                      <span>{roleLabel(context)}</span>
                    </span>
                  </label>
                );
              })}
            </fieldset>
          </div>
        )}
        {error && (
          <p role="alert" className="text-muted text-[11px] leading-[2] [&:not(:empty)]:mt-3">
            {error.message}
          </p>
        )}
        {notice && (
          <p role="status" className="text-muted text-[11px] leading-[2] [&:not(:empty)]:mt-3">
            {notice}
          </p>
        )}
        <div className="shrink-0 empty:hidden [&>*]:mt-0! [&>*]:min-h-11! [&>*]:py-2!">
          {unauthorized ? (
            <a
              href={`${routes.login}?mode=live`}
              className="w-full min-h-[50px] border-0 rounded-[9px] py-3 px-[14px] flex items-center justify-center gap-3 [background:var(--brand)] text-[color:var(--on-brand)] text-[12px] font-semibold mt-5 [&:disabled]:[background:var(--surface-soft)] [&:disabled]:text-muted [&:disabled]:cursor-not-allowed"
            >
              ورود مجدد
            </a>
          ) : contexts.isError ? (
            <button
              type="button"
              className="w-full min-h-[50px] border-0 rounded-[9px] py-3 px-[14px] flex items-center justify-center gap-3 [background:var(--brand)] text-[color:var(--on-brand)] text-[12px] font-semibold mt-5 [&:disabled]:[background:var(--surface-soft)] [&:disabled]:text-muted [&:disabled]:cursor-not-allowed"
              onClick={() => contexts.refetch()}
              disabled={contexts.isFetching}
            >
              تلاش مجدد
            </button>
          ) : (
            choices.length > 0 && (
              <button
                type="submit"
                className="w-full min-h-[50px] border-0 rounded-[9px] py-3 px-[14px] flex items-center justify-center gap-3 [background:var(--brand)] text-[color:var(--on-brand)] text-[12px] font-semibold mt-5 [&:disabled]:[background:var(--surface-soft)] [&:disabled]:text-muted [&:disabled]:cursor-not-allowed"
                disabled={
                  !selected || contexts.isFetching || selection.isPending || selection.isSuccess
                }
              >
                {selection.isPending ? "در حال انتخاب…" : "تأیید ساختمان و ادامه"}{" "}
                <ArrowLeft size={18} aria-hidden="true" />
              </button>
            )
          )}
        </div>
        <div className="flex min-h-11 shrink-0 items-center justify-between border-t border-line text-xs text-link">
          <Link
            href={routes.profile}
            aria-label="مشاهده پروفایل حساب کاربری"
            className="flex min-h-11 items-center gap-1"
          >
            <UserRound size={15} />
            پروفایل
          </Link>
          <Link
            href={routes.home}
            aria-label="بازگشت به صفحه اصلی"
            className="flex min-h-11 items-center gap-1"
          >
            <House size={15} />
            خانه
          </Link>
          <LogoutButton className="min-h-11 gap-1! px-0!" />
        </div>
      </form>
    </dialog>
  );
}
