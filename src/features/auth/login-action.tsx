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
      <ActionLink
        href="/login"
        variant="secondary"
        className="header-login min-h-[43px] py-[9px] px-4 gap-4 text-[12px] max-[521px]:py-[9px] max-[521px]:px-3 max-[521px]:gap-2 max-[521px]:text-[11px]"
      >
        ورود به سامانه <ArrowUpLeft size={17} aria-hidden="true" />
      </ActionLink>
    );
  return (
    <ActionLink href={authenticated ? "/login?mode=live" : "/login"}>
      {authenticated ? "داشبورد من" : "ورود به سامانه"} <ArrowLeft size={19} aria-hidden="true" />
    </ActionLink>
  );
}
