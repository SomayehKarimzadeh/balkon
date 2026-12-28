"use client";
import { useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  Download,
  FileSpreadsheet,
  Info,
  LoaderCircle,
  UploadCloud,
  X,
} from "lucide-react";
import { Modal } from "../shared/modal";
import { parseCsvPreview } from "./csv-preview";
export function SetupDialog({ onClose }: { onClose: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [rows, setRows] = useState<string[][]>([]);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const selection = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  function chooseFile(next?: File) {
    selection.current++;
    setRows([]);
    setStatus("");
    setError("");
    setBusy(false);
    if (!next) {
      setFile(null);
      return;
    }
    if (!/\.(csv|xlsx|xls)$/i.test(next.name)) {
      setFile(null);
      setError("فایل CSV یا اکسل انتخاب کنید.");
      return;
    }
    if (next.size > 5 * 1024 * 1024) {
      setFile(null);
      setError("حجم فایل باید حداکثر ۵ مگابایت باشد.");
      return;
    }
    setFile(next);
  }
  async function preview() {
    if (!file) return;
    if (!/\.csv$/i.test(file.name)) {
      setError("پیش‌نمایش اکسل هنوز فعال نیست؛ برای بررسی اطلاعات، خروجی CSV انتخاب کنید.");
      return;
    }
    const current = selection.current;
    setBusy(true);
    setError("");
    try {
      const parsed = parseCsvPreview(await file.text());
      if (current !== selection.current) return;
      setRows(parsed);
      setStatus("پیش‌نمایش آماده است. در این نسخه، اطلاعات در سرور ثبت نمی‌شود.");
    } catch (error) {
      if (current === selection.current)
        setError(error instanceof Error ? error.message : "فایل قابل‌خواندن نیست.");
    } finally {
      if (current === selection.current) setBusy(false);
    }
  }
  return (
    <Modal
      compact
      title="راه‌اندازی سریع ساختمان"
      description="اطلاعات واحدها را با فایل نمونه آماده کنید و پیش‌نمایش آن را ببینید."
      onClose={onClose}
    >
      <div className="grid gap-[14px] p-[18px] max-[601px]:py-[18px] max-[601px]:px-4 max-[601px]:gap-4">
        <ol
          className="grid grid-cols-[repeat(3,_minmax(0,_1fr))] gap-2 list-none p-0 m-0 [&_li]:flex [&_li]:items-center [&_li]:gap-[7px] [&_li]:text-[color:#4b5e73] [&_li]:text-[14px] [&_li]:[border-bottom:2px_solid_#e8edf4] [&_li]:pb-[14px] [&_li[data-active=true]]:text-[color:#2563eb] [&_li[data-active=true]]:[border-color:#2563eb] [&_li[data-active=true]]:font-bold [&_li[data-active=true]_.ui-setup-stepNumber]:[background:#eaf2ff] max-[601px]:[&_li]:flex-col max-[601px]:[&_li]:text-center max-[601px]:[&_li]:text-[14px]"
          aria-label="مراحل ورود اطلاعات"
        >
          {["دریافت و تکمیل نمونه", "انتخاب فایل", "بررسی اطلاعات"].map((label, index) => {
            const active = rows.length > 0 ? 2 : file ? 1 : 0;
            return (
              <li
                key={label}
                data-active={index <= active}
                aria-current={index === active ? "step" : undefined}
              >
                <span className="ui-setup-stepNumber grid place-items-center shrink-0 w-[25px] h-[25px] rounded-[50%] [background:#f0f4f9]">
                  {index < active ? (
                    <Check size={14} aria-hidden="true" />
                  ) : (
                    (index + 1).toLocaleString("fa-IR")
                  )}
                </span>
                {label}
              </li>
            );
          })}
        </ol>
        <div className="flex items-center gap-3 [border:1px_solid_#e2e8f0] p-4 rounded-[14px] [&_>_svg]:text-[color:#258268] [&_>_svg]:shrink-0 [&_>_div]:flex-1 [&_strong]:text-[15px] [&_strong]:text-[color:#233e59] [&_p]:text-[14px] [&_p]:text-[color:#4b5e73] [&_p]:leading-[1.9] [&_p]:mt-1 max-[601px]:flex-wrap max-[601px]:[&_.ui-setup-button]:w-full">
          <FileSpreadsheet size={28} aria-hidden="true" />
          <div>
            <strong>فایل نمونه CSV</strong>
            <p>
              ستون‌های آماده برای ساختمان، بلوک، طبقه و واحد؛ در اکسل تکمیل و با فرمت CSV ذخیره
              کنید.
            </p>
          </div>
          <a
            className="ui-setup-button [&:focus-visible]:[outline:3px_solid_#93b8f5] [&:focus-visible]:[outline-offset:3px] inline-flex items-center justify-center min-h-[44px] gap-[7px] [border:1px_solid_#dce4ef] rounded-[10px] py-[9px] px-[14px] bg-white text-[color:#304c67] text-[15px] font-semibold cursor-pointer no-underline [&:hover]:[background:#f4f7fb]"
            href="/templates/building-template.csv"
            download
          >
            <Download size={16} aria-hidden="true" />
            دانلود فایل نمونه
          </a>
        </div>
        <label
          className="relative flex items-center flex-col justify-center gap-3 min-h-[148px] [border:2px_dashed_#cbd9ec] rounded-[16px] [background:#fafcff] p-4 text-center cursor-pointer [&:hover]:[background:#eff6ff] [&:hover]:[border-color:#2563eb] [&[data-dragging=true]]:[background:#eff6ff] [&[data-dragging=true]]:[border-color:#2563eb] [&:focus-within]:[outline:3px_solid_#93b8f5] [&:focus-within]:[outline-offset:3px] [&_strong]:text-[14px] [&_strong]:text-[color:#233e59] [&_small]:text-[14px] [&_small]:text-[color:#4b5e73] [&_small]:leading-[1.8] [&_input]:absolute [&_input]:[inset:0] [&_input]:w-full [&_input]:h-full [&_input]:opacity-[0] [&_input]:cursor-pointer"
          data-dragging={dragging}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            chooseFile(event.dataTransfer.files[0]);
          }}
        >
          <span className="grid place-items-center w-[54px] h-[54px] [border:1px_solid_#dce8fa] rounded-[16px] text-[color:#2563eb] bg-white">
            <UploadCloud size={27} aria-hidden="true" />
          </span>
          <strong>
            {file ? "برای تغییر فایل کلیک کنید" : "فایل اطلاعات ساختمان را اینجا رها کنید"}
          </strong>
          <small>یا برای انتخاب فایل کلیک کنید</small>
          <small id="setup-file-help">CSV، XLSX یا XLS · حداکثر ۵ مگابایت</small>
          <input
            type="file"
            ref={inputRef}
            accept=".csv,.xlsx,.xls"
            aria-label="فایل اطلاعات ساختمان"
            aria-describedby="setup-file-help"
            aria-invalid={!!error}
            onChange={(event) => chooseFile(event.target.files?.[0])}
          />
        </label>
        {file && (
          <div className="flex items-center gap-3 [border:1px_solid_#cfe4dc] rounded-[14px] p-[14px] [background:#f5fbf8] text-[color:#258268] [&_>_div]:flex-1 [&_>_div]:min-w-0 [&_strong]:block [&_strong]:[overflow-wrap:anywhere] [&_strong]:text-[15px] [&_small]:block [&_small]:mt-1 [&_small]:text-[14px] [&_small]:text-[color:#60748b]">
            <FileSpreadsheet size={25} aria-hidden="true" />
            <div>
              <strong dir="auto">{file.name}</strong>
              <small>
                {(file.size / 1024).toLocaleString("fa-IR", { maximumFractionDigits: 1 })} کیلوبایت
                · {rows.length ? "بررسی‌شده" : "آماده بررسی"}
              </small>
            </div>
            <button
              type="button"
              className="[&:focus-visible]:[outline:3px_solid_#93b8f5] [&:focus-visible]:[outline-offset:3px] grid place-items-center min-w-[44px] min-h-[44px] border-0 rounded-[10px] bg-white text-[color:#4b5e73] cursor-pointer"
              aria-label="حذف فایل انتخاب‌شده"
              onClick={() => {
                chooseFile();
                if (inputRef.current) {
                  inputRef.current.value = "";
                  inputRef.current.focus();
                }
              }}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        )}
        <p className="flex items-start gap-2 text-[14px] leading-[1.9] text-[color:#60748b] [&_svg]:shrink-0 [&_svg]:mt-[3px]">
          <Info size={16} aria-hidden="true" />
          در این نسخه فقط پیش‌نمایش CSV فعال است؛ اطلاعات در سرور ثبت نمی‌شود. برای فایل اکسل، ابتدا
          خروجی CSV بگیرید.
        </p>
        {error && (
          <p className="text-[color:#b34f55] text-[11px]" role="alert">
            {error}
          </p>
        )}
        {rows.length > 0 && (
          <section aria-label="نتیجه بررسی فایل">
            <div className="flex items-center justify-between gap-2 mb-[10px] text-[15px] text-[color:#233e59] [&_span]:text-[14px] [&_span]:text-[color:#4b5e73]">
              <strong>پیش‌نمایش اطلاعات</strong>
              <span>حداکثر ۵ ردیف نخست</span>
            </div>
            <div
              className="max-h-[220px] overflow-auto [border:1px_solid_var(--border)] rounded-[8px] [&_table]:border-collapse [&_table]:w-full [&_table]:text-[10px] [&_th]:[border:1px_solid_var(--border)] [&_th]:p-2 [&_th]:whitespace-nowrap [&_th]:text-start [&_td]:[border:1px_solid_var(--border)] [&_td]:p-2 [&_td]:whitespace-nowrap [&_td]:text-start [&_th]:[background:#eef3f8]"
              tabIndex={0}
              role="region"
              aria-label="پیش‌نمایش اطلاعات CSV"
            >
              <table>
                <caption className="sr-only">پنج ردیف نخست فایل انتخاب‌شده</caption>
                <thead>
                  <tr>
                    {rows[0].map((cell, index) => (
                      <th key={index} scope="col">
                        {cell}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(1).map((row, index) => (
                    <tr key={index}>
                      {row.map((cell, index) => (
                        <td key={index}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
        {status && (
          <p
            className="text-[11px] py-[10px] px-3 rounded-[8px] [background:#edf5f0] text-[color:#408064]"
            role="status"
          >
            {status}
          </p>
        )}
      </div>
      <footer className="flex justify-end gap-[10px] py-4 px-6 [border-top:1px_solid_#e8edf4] [background:#fafcff] max-[601px]:py-[14px] max-[601px]:px-4 max-[601px]:[&_.ui-setup-button]:flex-1">
        <button
          type="button"
          className="ui-setup-button [&:focus-visible]:[outline:3px_solid_#93b8f5] [&:focus-visible]:[outline-offset:3px] inline-flex items-center justify-center min-h-[44px] gap-[7px] [border:1px_solid_#dce4ef] rounded-[10px] py-[9px] px-[14px] bg-white text-[color:#304c67] text-[15px] font-semibold cursor-pointer no-underline [&:hover]:[background:#f4f7fb]"
          onClick={onClose}
        >
          بستن
        </button>
        <button
          type="button"
          className="ui-setup-button [&:focus-visible]:[outline:3px_solid_#93b8f5] [&:focus-visible]:[outline-offset:3px] inline-flex items-center justify-center min-h-[44px] gap-[7px] [border:1px_solid_#dce4ef] rounded-[10px] py-[9px] px-[14px] bg-white text-[color:#304c67] text-[15px] font-semibold cursor-pointer no-underline [&:hover]:[background:#f4f7fb] [background:#2563eb] [border-color:#2563eb] text-white [&:hover]:[background:#1d4ed8] [&:disabled]:opacity-[0.5] [&:disabled]:cursor-not-allowed"
          onClick={preview}
          disabled={!file || busy}
          aria-busy={busy}
        >
          {busy ? (
            <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
          ) : (
            <ArrowLeft size={16} aria-hidden="true" />
          )}
          {busy ? "در حال بررسی…" : "پیش‌نمایش اطلاعات"}
        </button>
      </footer>
    </Modal>
  );
}
