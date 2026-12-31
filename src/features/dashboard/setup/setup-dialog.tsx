"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, FileSpreadsheet, LoaderCircle, UploadCloud } from "lucide-react";
import type { BuildingImportIssue, BuildingImportReview } from "@/types/building-import";
import { displayDate } from "@/lib/display-date";
import { importIssues } from "@/lib/building-import";
import { userErrorMessage } from "@/lib/user-error-message";
import { Modal } from "../shared/modal";
import { ResidentTemplateDownload } from "./resident-template-download";
import { ImportFeedback } from "./import-feedback";

export function SetupDialog({
  onClose,
  contextCode,
  canImport = true,
}: {
  onClose: () => void;
  contextCode?: string;
  canImport?: boolean;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [review, setReview] = useState<BuildingImportReview | null>(null);
  const [error, setError] = useState("");
  const [issues, setIssues] = useState<BuildingImportIssue[]>([]);
  const [busy, setBusy] = useState(false);
  const [completed, setCompleted] = useState(false);
  const running = useRef(false);
  const router = useRouter();
  const queryClient = useQueryClient();
  function chooseFile(next?: File) {
    if (running.current) return;
    setReview(null);
    setIssues([]);
    setError("");
    setFile(null);
    if (!next) return;
    if (!/\.(csv|xlsx|xls)$/i.test(next.name)) {
      setError("فایل CSV یا اکسل انتخاب کنید.");
      return;
    }
    if (!next.size || next.size > 5 * 1024 * 1024) {
      setError("فایل نباید خالی باشد و حجم آن باید حداکثر ۵ مگابایت باشد.");
      return;
    }
    setFile(next);
  }
  async function send(commit: boolean) {
    if (
      running.current ||
      !canImport ||
      !contextCode ||
      !file ||
      (commit && (!review || review.hasErrors || review.status !== "parsed"))
    )
      return;
    running.current = true;
    setBusy(true);
    setError("");
    setIssues([]);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("contextCode", contextCode);
      const response = await fetch(
        commit
          ? `/api/buildings/imports/${encodeURIComponent(review!.id)}/commit`
          : "/api/buildings/imports",
        {
          method: "POST",
          ...(commit
            ? {
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ contextCode }),
              }
            : { body: form }),
        },
      );
      const result = await response.json();
      if (!response.ok || !result.success) {
        setIssues(importIssues(result.errors));
        throw new Error(
          userErrorMessage(result.message, "درخواست انجام نشد. دوباره وضعیت فایل را بررسی کنید."),
        );
      }
      if (commit) {
        setCompleted(true);
        await queryClient.invalidateQueries();
        router.refresh();
      } else setReview(result.data);
    } catch (failure) {
      setError(
        userErrorMessage(
          failure instanceof Error ? failure.message : null,
          "ارتباط قطع شد؛ نتیجه درخواست مشخص نیست. وضعیت ساختمان را بررسی کنید.",
        ),
      );
    } finally {
      running.current = false;
      setBusy(false);
    }
  }
  return (
    <Modal
      compact
      preventClose={busy}
      title="راه‌اندازی سریع ساختمان"
      description="فایل ساکنان را ارسال کنید، نتیجه را بخوانید و سپس ثبت نهایی را بزنید."
      onClose={onClose}
    >
      <div className="grid min-w-0 gap-4 p-4 sm:p-5">
        {completed ? (
          <section
            role="status"
            className="rounded-2xl border border-line bg-success-soft p-5 text-success"
          >
            <CheckCircle2 className="mb-3" aria-hidden="true" />
            <h3 className="text-lg font-bold">اطلاعات ساختمان ثبت شد</h3>
            <p className="mt-2 text-base leading-8">
              اطلاعات واحدها و ساکنان در ساختمان انتخاب‌شده ثبت شد.
            </p>
          </section>
        ) : (
          <>
            <ol
              aria-label="مراحل ورود اطلاعات"
              className="grid grid-cols-3 gap-2 text-center text-sm text-muted"
            >
              {["دریافت نمونه", "ارسال فایل", "بررسی و ثبت"].map((label, index) => (
                <li
                  key={label}
                  aria-current={(review ? 2 : file ? 1 : 0) === index ? "step" : undefined}
                  className="border-b-2 border-line pb-3 aria-[current=step]:border-blue-600 aria-[current=step]:font-bold aria-[current=step]:text-link"
                >
                  {label}
                </li>
              ))}
            </ol>
            <section className="flex flex-wrap items-center gap-3 rounded-xl border border-line p-4">
              <FileSpreadsheet className="text-success" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-bold">فایل نمونه اطلاعات ساکنان</h3>
                <p className="mt-1 text-sm leading-7 text-muted">
                  اطلاعات را مطابق ستون‌های نمونه تکمیل کنید.
                </p>
              </div>
              <ResidentTemplateDownload />
            </section>
            <label
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                chooseFile(event.dataTransfer.files[0]);
              }}
              className="relative grid min-h-40 min-w-0 cursor-pointer place-items-center gap-2 rounded-2xl border-2 border-dashed border-line bg-info-soft/50 p-5 text-center focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-blue-600"
            >
              <UploadCloud size={32} className="text-link" aria-hidden="true" />
              <strong className="text-base">
                {file ? "برای تغییر فایل کلیک کنید" : "انتخاب فایل اطلاعات ساختمان"}
              </strong>
              <span className="text-sm leading-7 text-muted">
                فایل را انتخاب کنید یا اینجا رها کنید
                <br />
                CSV، XLSX یا XLS · حداکثر ۵ مگابایت
              </span>
              <input
                disabled={busy}
                type="file"
                accept=".csv,.xlsx,.xls"
                aria-label="فایل اطلاعات ساختمان"
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-wait"
                onChange={(event) => chooseFile(event.target.files?.[0])}
              />
            </label>
            {file && (
              <p
                dir="auto"
                className="rounded-xl bg-soft p-3 text-sm text-ink [overflow-wrap:anywhere]"
              >
                {file.name}
              </p>
            )}
            <p className="text-sm leading-7 text-muted">
              ارسال فایل فقط برای بررسی است. اطلاعات پس از زدن «ثبت نهایی اطلاعات» ثبت می‌شوند.
            </p>
            {!contextCode && (
              <p role="alert" className="text-sm leading-7 text-warning">
                برای ارسال فایل، ساختمان را در حساب مدیریتی انتخاب کنید.
              </p>
            )}
            {contextCode && !canImport && (
              <p
                role="alert"
                className="rounded-xl bg-warning-soft p-4 text-sm leading-7 text-warning"
              >
                ورود اطلاعات از فایل در دسترسی فعلی این ساختمان فعال نیست. فایل نمونه قابل دریافت
                است؛ برای ارسال، مجوز ورود اکسل باید فعال باشد.
              </p>
            )}
            {error && (
              <p
                role="alert"
                className="rounded-xl bg-danger-soft p-4 text-base leading-8 text-danger"
              >
                {error}
              </p>
            )}
            <ImportFeedback review={review} requestErrors={issues} />
            {review && !review.hasErrors && review.status === "parsed" && (
              <section className="rounded-xl border border-line bg-info-soft p-4">
                <h3 className="text-base font-bold">آماده ثبت نهایی</h3>
                <p className="mt-2 text-sm leading-7">
                  تاریخ شروع سکونت، تاریخ ثبت امروز ({displayDate(new Date().toISOString())}) خواهد
                  بود.{" "}
                  {review.hasWarnings
                    ? "با خواندن هشدارها می‌توانید ثبت نهایی را انجام دهید."
                    : "برای ثبت واحدها و ساکنان دکمه زیر را بزنید."}
                </p>
              </section>
            )}
          </>
        )}
      </div>
      <footer className="sticky bottom-0 flex flex-wrap justify-end gap-3 border-t border-line bg-surface p-4">
        <button
          type="button"
          disabled={busy}
          onClick={onClose}
          className="min-h-12 rounded-xl border border-line px-4 text-base focus-visible:outline-3 focus-visible:outline-blue-600 disabled:opacity-50"
        >
          {completed ? "تمام" : "بستن"}
        </button>
        {!completed && (
          <button
            type="button"
            disabled={
              busy ||
              !file ||
              !contextCode ||
              !canImport ||
              !!review?.hasErrors ||
              (!!review && review.status !== "parsed")
            }
            onClick={() => void send(!!review)}
            aria-busy={busy}
            className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#153c60] px-4 text-base font-bold text-white hover:bg-[#0e2d49] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
          >
            {busy && <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />}
            {busy
              ? "در حال پردازش؛ لطفاً صبر کنید…"
              : review
                ? review.hasWarnings
                  ? "ثبت نهایی با وجود هشدارها"
                  : "ثبت نهایی اطلاعات"
                : "ارسال و بررسی فایل"}
          </button>
        )}
      </footer>
    </Modal>
  );
}
