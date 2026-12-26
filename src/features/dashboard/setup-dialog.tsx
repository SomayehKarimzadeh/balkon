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
import { Modal } from "./modal";
import { parseCsvPreview } from "./csv-preview";
import styles from "./workspace.module.css";
import setup from "./setup.module.css";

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
      <div className={setup.body}>
        <ol className={setup.steps} aria-label="مراحل ورود اطلاعات">
          {["دریافت و تکمیل نمونه", "انتخاب فایل", "بررسی اطلاعات"].map((label, index) => {
            const active = rows.length > 0 ? 2 : file ? 1 : 0;
            return (
              <li
                key={label}
                data-active={index <= active}
                aria-current={index === active ? "step" : undefined}
              >
                <span className={setup.stepNumber}>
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
        <div className={setup.template}>
          <FileSpreadsheet size={28} aria-hidden="true" />
          <div>
            <strong>فایل نمونه CSV</strong>
            <p>
              ستون‌های آماده برای ساختمان، بلوک، طبقه و واحد؛ در اکسل تکمیل و با فرمت CSV ذخیره
              کنید.
            </p>
          </div>
          <a className={setup.button} href="/templates/building-template.csv" download>
            <Download size={16} aria-hidden="true" />
            دانلود فایل نمونه
          </a>
        </div>
        <label
          className={setup.upload}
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
          <span className={setup.uploadIcon}>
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
          <div className={setup.file}>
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
              className={setup.remove}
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
        <p className={setup.note}>
          <Info size={16} aria-hidden="true" />
          در این نسخه فقط پیش‌نمایش CSV فعال است؛ اطلاعات در سرور ثبت نمی‌شود. برای فایل اکسل، ابتدا
          خروجی CSV بگیرید.
        </p>
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        {rows.length > 0 && (
          <section aria-label="نتیجه بررسی فایل">
            <div className={setup.previewHeading}>
              <strong>پیش‌نمایش اطلاعات</strong>
              <span>حداکثر ۵ ردیف نخست</span>
            </div>
            <div
              className={styles.previewTable}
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
          <p className={styles.formStatus} role="status">
            {status}
          </p>
        )}
      </div>
      <footer className={setup.footer}>
        <button type="button" className={setup.button} onClick={onClose}>
          بستن
        </button>
        <button
          type="button"
          className={`${setup.button} ${setup.primary}`}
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
