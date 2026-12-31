"use client";

import { useEffect, useRef, useState } from "react";
import { Download, LoaderCircle } from "lucide-react";
import { downloadFilename } from "@/lib/download-filename";
import { userErrorMessage } from "@/lib/user-error-message";

export function ResidentTemplateDownload() {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  const pendingRequest = useRef<AbortController | null>(null);
  useEffect(() => () => pendingRequest.current?.abort(), []);
  async function download() {
    if (downloading) return;
    const controller = new AbortController();
    pendingRequest.current = controller;
    setDownloading(true);
    setError("");
    try {
      const response = await fetch("/api/buildings/templates/residents", {
        cache: "no-store",
        signal: controller.signal,
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(
          userErrorMessage(body?.message, "فایل نمونه دریافت نشد؛ دوباره تلاش کنید."),
        );
      }
      const file = await response.blob();
      if (file.size === 0 || /(?:json|html)/i.test(file.type))
        throw new Error("فایل نمونه معتبر نیست؛ دوباره تلاش کنید.");
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = downloadFilename(
        response.headers.get("content-disposition"),
        "residents-template",
      );
      document.body.appendChild(link);
      try {
        link.click();
      } finally {
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch (error) {
      if (!controller.signal.aborted)
        setError(
          userErrorMessage(
            error instanceof Error ? error.message : null,
            "فایل نمونه دریافت نشد؛ دوباره تلاش کنید.",
          ),
        );
    } finally {
      if (!controller.signal.aborted) setDownloading(false);
      if (pendingRequest.current === controller) pendingRequest.current = null;
    }
  }
  return (
    <div className="grid shrink-0 gap-2 max-[601px]:w-full">
      <button
        type="button"
        onClick={download}
        disabled={downloading}
        aria-busy={downloading}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-sm! font-semibold text-link hover:bg-soft focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand disabled:cursor-wait disabled:opacity-60"
      >
        {downloading ? (
          <LoaderCircle size={17} className="animate-spin" aria-hidden="true" />
        ) : (
          <Download size={17} aria-hidden="true" />
        )}
        {downloading ? "در حال دریافت…" : "دانلود فایل نمونه"}
      </button>
      {error && (
        <p role="alert" className="max-w-[240px] text-sm! leading-7 text-danger!">
          {error}
        </p>
      )}
    </div>
  );
}
