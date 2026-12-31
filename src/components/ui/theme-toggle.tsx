"use client";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/providers/theme-provider";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const dark = theme === "dark";
  const Icon = dark ? Sun : Moon;
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={dark ? "فعال کردن حالت روشن" : "فعال کردن حالت تیره"}
      aria-pressed={dark}
      className="inline-flex min-h-12 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-2.5 text-sm font-semibold text-ink shadow-sm hover:bg-soft focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-link"
    >
      <Icon size={18} aria-hidden="true" />
      <span>{dark ? "روشن" : "تیره"}</span>
    </button>
  );
}
