"use client";

import { useEffect, useSyncExternalStore } from "react";
import { WifiOff } from "lucide-react";
import { getOnlineSnapshot, getServerOnlineSnapshot, subscribeToConnection } from "./browser-state";
import styles from "./pwa.module.css";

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
    <div className={styles.connectionNotice} role="status">
      <WifiOff size={17} aria-hidden="true" />
      <span>اتصال اینترنت قطع است؛ برای دریافت اطلاعات به‌روز دوباره متصل شوید.</span>
    </div>
  );
}
