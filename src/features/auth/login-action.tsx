"use client";
import { skipToken, useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowUpLeft } from "lucide-react";
import { ActionLink } from "@/components/ui/action-link";

export function LoginAction({ hasToken, header = false }: { hasToken: boolean; header?: boolean }) {
  const { data: signedIn } = useQuery<boolean>({
    queryKey: ["auth", "signed-in"],
    queryFn: skipToken,
    gcTime: Infinity,
  });
  const authenticated = signedIn ?? hasToken;
  if (header)
    return authenticated ? null : (
      <ActionLink href="/login" variant="secondary" className="header-login">
        ورود به سامانه <ArrowUpLeft size={17} aria-hidden="true" />
      </ActionLink>
    );
  return (
    <ActionLink href={authenticated ? "/login?mode=live" : "/login"}>
      {authenticated ? "داشبورد من" : "ورود به سامانه"} <ArrowLeft size={19} aria-hidden="true" />
    </ActionLink>
  );
}
