type Notify = () => void;

export function subscribeToConnection(notify: Notify) {
  window.addEventListener("online", notify);
  window.addEventListener("offline", notify);
  return () => {
    window.removeEventListener("online", notify);
    window.removeEventListener("offline", notify);
  };
}

export const getOnlineSnapshot = () => navigator.onLine;
export const getServerOnlineSnapshot = () => true;

export function subscribeToDisplayMode(notify: Notify) {
  const media = window.matchMedia("(display-mode: standalone)");
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

export function getInstallEnvironment(): "browser" | "ios" | "standalone" | "insecure" {
  const iosNavigator = navigator as Navigator & { standalone?: boolean };
  if (window.matchMedia("(display-mode: standalone)").matches || iosNavigator.standalone) {
    return "standalone";
  }
  if (!window.isSecureContext) return "insecure";
  if (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  )
    return "ios";
  return "browser";
}

export const getServerInstallEnvironment = () => "browser" as const;
