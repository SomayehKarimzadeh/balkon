"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Download, ExternalLink, Share, Smartphone, X } from "lucide-react";
import { site } from "@/lib/site";
import {
  getInstallEnvironment,
  getServerInstallEnvironment,
  subscribeToDisplayMode,
} from "./browser-state";
interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{
    outcome: "accepted" | "dismissed";
  }>;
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
        className="min-h-[44px] inline-flex items-center justify-center gap-[7px] text-[color:var(--brand-strong)] [background:transparent] py-1 px-0 border-0 [font:inherit] [font-weight:550] [&:hover]:text-[color:var(--brand-deep)]"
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
        className="w-[min(460px,_calc(100%_-_32px))] max-h-[calc(100dvh_-_40px)] m-auto p-0 [border:1px_solid_var(--line)] rounded-[18px] bg-surface text-ink overflow-y-auto [box-shadow:0_24px_80px_#09233f26] [&::backdrop]:[background:#061b32a6] [&_h2]:text-[23px] [&_h2]:[font-weight:750] [&_h2]:leading-[1.8] [&_h2]:tracking-[-0.5px] [&_p]:text-[12px] [&_p]:text-muted [&_p]:leading-[2.1] [&_p]:mt-[13px] [&_.ui-pwa-guideNote]:p-3 [&_.ui-pwa-guideNote]:[background:var(--canvas)] [&_.ui-pwa-guideNote]:[border:1px_solid_var(--line)] [&_.ui-pwa-guideNote]:rounded-[8px] [&_.ui-pwa-guideNote]:text-[11px] [&_.ui-pwa-connectionHint]:[border-top:1px_solid_var(--line)] [&_.ui-pwa-connectionHint]:pt-[15px] [&_.ui-pwa-connectionHint]:mt-[23px] [&_.ui-pwa-connectionHint]:text-[10px] max-[521px]:[&_h2]:text-[21px]"
        aria-labelledby="install-title"
        aria-describedby="install-description"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
      >
        <div className="relative p-8 max-[521px]:py-[27px] max-[521px]:px-[22px]">
          <button
            type="button"
            className="absolute [top:10px] [left:10px] grid place-items-center w-[44px] h-[44px] [background:transparent] text-muted border-0 rounded-[8px] [&:hover]:[background:var(--canvas)]"
            aria-label="بستن راهنمای نصب"
            onClick={() => dialogRef.current?.close()}
          >
            <X size={20} aria-hidden="true" />
          </button>
          <span className="w-[65px] h-[65px] grid place-items-center text-[color:var(--brand-strong)] [background:var(--brand-soft)] rounded-[17px] mb-[18px]">
            <Smartphone size={30} aria-hidden="true" />
          </span>
          <h2 id="install-title">{site.name}، کنار برنامه‌های شما</h2>
          <p id="install-description">
            با افزودن بالکن به دستگاه، آن را با آیکن اختصاصی و در پنجره‌ای مستقل باز کنید.
          </p>
          {environment === "insecure" ? (
            <p className="ui-pwa-guideNote [&_svg]:[display:inline] [&_svg]:[vertical-align:middle] [&_svg]:me-1">
              برای نصب، سایت را با نشانی امن HTTPS باز کنید.
            </p>
          ) : environment === "ios" ? (
            <ol className="[margin:22px_0_0] ps-[22px] text-[12px] leading-[2.2] [&_li_+_li]:mt-[10px] [&_svg]:inline-block [&_svg]:[vertical-align:middle] [&_svg]:mx-[3px]">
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
                  className="flex items-center justify-center gap-[9px] w-full min-h-[48px] py-[10px] px-[18px] mt-[21px] [background:var(--brand)] text-[color:var(--on-brand)] border-0 rounded-[9px] text-[13px] font-semibold [&:disabled]:opacity-[0.7] [&:disabled]:cursor-wait"
                  type="button"
                  onClick={install}
                  disabled={busy}
                >
                  <Download size={17} aria-hidden="true" />
                  {busy ? "در حال بازکردن پنجرهٔ نصب…" : "نصب روی دستگاه"}
                </button>
              )}
              <ol className="[margin:22px_0_0] ps-[22px] text-[12px] leading-[2.2] [&_li_+_li]:mt-[10px] [&_svg]:inline-block [&_svg]:[vertical-align:middle] [&_svg]:mx-[3px]">
                <li>منوی مرورگر یا آیکن نصب کنار نوار آدرس را باز کنید.</li>
                <li>
                  گزینهٔ «نصب برنامه» یا <bdi dir="ltr">Install app</bdi> را انتخاب کنید. در بعضی
                  مرورگرها نام آن «افزودن به صفحهٔ اصلی» است.
                </li>
                <li>نام برنامه را بررسی و نصب را تأیید کنید.</li>
              </ol>
              <p className="ui-pwa-guideNote [&_svg]:[display:inline] [&_svg]:[vertical-align:middle] [&_svg]:me-1">
                <ExternalLink size={14} aria-hidden="true" />
                اگر گزینهٔ نصب را نمی‌بینید، این نشانی را در Chrome یا Edge به‌روز باز کنید. امکان
                نصب به مرورگر و دستگاه بستگی دارد.
              </p>
            </>
          )}
          <p className="ui-pwa-connectionHint">
            برای ورود و دریافت اطلاعات به‌روز، اتصال اینترنت لازم است.
          </p>
          <div
            className="text-[color:var(--brand-strong)] text-[12px] leading-[2] [&:not(:empty)]:mt-3"
            role="status"
          >
            {status}
          </div>
        </div>
      </dialog>
    </>
  );
}
