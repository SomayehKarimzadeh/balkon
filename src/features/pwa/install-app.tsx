"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Download, ExternalLink, Share, Smartphone, X } from "lucide-react";
import { site } from "@/lib/site";
import {
  getInstallEnvironment,
  getServerInstallEnvironment,
  subscribeToDisplayMode,
} from "./browser-state";
import styles from "./pwa.module.css";

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallApp() {
  const environment = useSyncExternalStore(
    subscribeToDisplayMode,
    getInstallEnvironment,
    getServerInstallEnvironment,
  );
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    function capturePrompt(event: Event) {
      event.preventDefault();
      setPrompt(event as InstallPromptEvent);
    }
    function onInstalled() {
      dialogRef.current?.close();
      setInstalled(true);
      setPrompt(null);
    }
    window.addEventListener("beforeinstallprompt", capturePrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", capturePrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    if (!prompt || busy) return;
    setBusy(true);
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === "accepted") dialogRef.current?.close();
      else setStatus("نصب انجام نشد. هر زمان خواستید از منوی مرورگر اقدام کنید.");
    } catch {
      setStatus("نصب مستقیم در دسترس نیست؛ از راهنمای زیر و منوی مرورگر استفاده کنید.");
    } finally {
      setPrompt(null);
      setBusy(false);
    }
  }

  if (installed || environment === "standalone") return null;

  return (
    <>
      <button
        className={styles.installTrigger}
        type="button"
        onClick={() => {
          setStatus("");
          dialogRef.current?.showModal();
        }}
        aria-haspopup="dialog"
      >
        <Download size={15} aria-hidden="true" /> نصب {site.name}
      </button>
      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby="install-title"
        aria-describedby="install-description"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
      >
        <div className={styles.dialogContent}>
          <button
            type="button"
            className={styles.closeButton}
            aria-label="بستن راهنمای نصب"
            onClick={() => dialogRef.current?.close()}
          >
            <X size={20} aria-hidden="true" />
          </button>
          <span className={styles.installIcon}>
            <Smartphone size={30} aria-hidden="true" />
          </span>
          <h2 id="install-title">{site.name}، کنار برنامه‌های شما</h2>
          <p id="install-description">
            با افزودن بالکن به دستگاه، آن را با آیکن اختصاصی و در پنجره‌ای مستقل باز کنید.
          </p>
          {environment === "insecure" ? (
            <p className={styles.guideNote}>برای نصب، سایت را با نشانی امن HTTPS باز کنید.</p>
          ) : environment === "ios" ? (
            <ol className={styles.steps}>
              <li>این صفحه را در مرورگر Safari باز کنید.</li>
              <li>
                دکمهٔ اشتراک‌گذاری <Share size={15} aria-label="Share" /> را بزنید.
              </li>
              <li>
                گزینهٔ <bdi dir="ltr">Add to Home Screen</bdi> یا «افزودن به صفحهٔ اصلی» را انتخاب و
                تأیید کنید.
              </li>
            </ol>
          ) : (
            <>
              {prompt && (
                <button
                  className={styles.nativeInstall}
                  type="button"
                  onClick={install}
                  disabled={busy}
                >
                  <Download size={17} aria-hidden="true" />
                  {busy ? "در حال بازکردن پنجرهٔ نصب…" : "نصب روی دستگاه"}
                </button>
              )}
              <ol className={styles.steps}>
                <li>منوی مرورگر یا آیکن نصب کنار نوار آدرس را باز کنید.</li>
                <li>
                  گزینهٔ «نصب برنامه» یا <bdi dir="ltr">Install app</bdi> را انتخاب کنید. در بعضی
                  مرورگرها نام آن «افزودن به صفحهٔ اصلی» است.
                </li>
                <li>نام برنامه را بررسی و نصب را تأیید کنید.</li>
              </ol>
              <p className={styles.guideNote}>
                <ExternalLink size={14} aria-hidden="true" />
                اگر گزینهٔ نصب را نمی‌بینید، این نشانی را در Chrome یا Edge به‌روز باز کنید. امکان
                نصب به مرورگر و دستگاه بستگی دارد.
              </p>
            </>
          )}
          <p className={styles.connectionHint}>
            برای ورود و دریافت اطلاعات به‌روز، اتصال اینترنت لازم است.
          </p>
          <div className={styles.installStatus} role="status">
            {status}
          </div>
        </div>
      </dialog>
    </>
  );
}
