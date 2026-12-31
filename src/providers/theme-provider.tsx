"use client";
import { createContext, useContext, useEffect, useState } from "react";

export type Theme = "light" | "dark";
const themeKey = "balkon_theme";
const ThemeContext = createContext<{ theme: Theme; toggleTheme: () => void } | null>(null);

function saveTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.cookie = `${themeKey}=${theme}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
}

export function ThemeProvider({
  initialTheme,
  children,
}: {
  initialTheme: Theme;
  children: React.ReactNode;
}) {
  const [theme, setTheme] = useState(initialTheme);
  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    saveTheme(next);
    setTheme(next);
    try {
      localStorage.setItem(themeKey, next);
    } catch {
      /* The cookie still preserves the choice when storage is disabled. */
    }
  }
  useEffect(() => {
    function syncTheme(event: StorageEvent) {
      if (event.key === themeKey && (event.newValue === "light" || event.newValue === "dark")) {
        saveTheme(event.newValue);
        setTheme(event.newValue);
      }
    }
    window.addEventListener("storage", syncTheme);
    return () => window.removeEventListener("storage", syncTheme);
  }, []);
  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("ThemeProvider is required.");
  return context;
}
