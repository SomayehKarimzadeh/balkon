"use client";
import { useEffect, useSyncExternalStore } from "react";
import { WifiOff } from "lucide-react";
import { getOnlineSnapshot, getServerOnlineSnapshot, subscribeToConnection } from "./browser-state";
export function PwaRuntime() {
  const online = useSyncExternalStore(
    subscribeToConnection,
    getOnlineSnapshot,
    getServerOnlineSnapshot,
  );
  useEffect(() => {
    // Keep development free of persistent workers; verify offline support with build/start.
    if (
      process.env.NODE_ENV !== "production" ||
      !window.isSecureContext ||
      !("serviceWorker" in navigator)
    )
      return;
    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .catch((error) => console.warn("Offline support could not be registered.", error));
  }, []);
  if (online) return null;
  return (
    <div
      className="flex justify-center items-center gap-[9px] py-[11px] px-5 [background:var(--surface-soft)] [border-bottom:1px_solid_var(--line)] text-warning text-[12px] leading-[1.9] [&_svg]:shrink-0 max-[521px]:justify-start max-[521px]:text-[11px] max-[521px]:px-[18px]"
      role="status"
    >
      <WifiOff size={17} aria-hidden="true" />
      <span>اتصال اینترنت قطع است؛ برای دریافت اطلاعات به‌روز دوباره متصل شوید.</span>
    </div>
  );
}
