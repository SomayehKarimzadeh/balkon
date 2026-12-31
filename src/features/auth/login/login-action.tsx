"use client";
import { skipToken, useQuery } from "@tanstack/react-query";
import { ArrowLeft, LayoutDashboard, LogIn } from "lucide-react";
import Link from "next/link";
import { ActionLink } from "@/components/ui/action-link";
export function LoginAction({ hasToken, header = false }: { hasToken: boolean; header?: boolean }) {
  const { data: signedIn } = useQuery<boolean>({
    queryKey: ["auth", "signed-in"],
    queryFn: skipToken,
    gcTime: Infinity,
  });
  const authenticated = signedIn ?? hasToken;
  const href = authenticated ? "/login?mode=live" : "/login";
  const label = authenticated ? "رفتن به پنل من" : "ورود به سامانه";
  const Icon = authenticated ? LayoutDashboard : LogIn;
  if (header)
    return (
      <Link
        href={href}
        aria-label={label}
        className="header-login group inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#153b5c] bg-linear-to-bl from-[#18476c] to-[#0d2b45] px-3 py-2 text-sm font-bold text-white shadow-[0_4px_12px_#153b5c20] transition hover:-translate-y-0.5 hover:from-[#20577f] hover:to-[#123b5c] hover:shadow-[0_6px_18px_#153b5c30] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#ae8444] motion-reduce:transform-none sm:gap-3 sm:px-4"
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/10 text-[#f4dfb9]">
          <Icon size={19} aria-hidden="true" />
        </span>
        <span>
          <span className="sm:hidden">{authenticated ? "پنل من" : "ورود"}</span>
          <span className="hidden sm:inline">{label}</span>
        </span>
        <ArrowLeft
          size={16}
          aria-hidden="true"
          className="hidden text-white/70 transition-transform group-hover:-translate-x-0.5 sm:block"
        />
      </Link>
    );
  return (
    <ActionLink href={href}>
      {label} <ArrowLeft size={19} aria-hidden="true" />
    </ActionLink>
  );
}
