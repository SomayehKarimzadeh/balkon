import { cookies } from "next/headers";
import { LoginAction } from "@/features/auth/login/login-action";
import Link from "next/link";
import { Brand } from "./brand";
import { ThemeToggle } from "@/components/ui/theme-toggle";
export async function SiteHeader() {
  const hasToken = Boolean((await cookies()).get("balkon_token")?.value);
  return (
    <header className="site-header bg-surface [border-bottom:1px_solid_var(--line)]">
      <div className="ui-public-container w-[min(1200px,_calc(100%_-_96px))] mx-auto max-[1101px]:w-[calc(100%_-_64px)] max-[801px]:w-[calc(100%_-_40px)] max-[521px]:w-[calc(100%_-_36px)] header-inner min-h-[100px] flex items-center justify-between gap-6 max-[801px]:min-h-[84px] max-[801px]:gap-[15px] max-[521px]:gap-2 max-[521px]:[&_.brand-name]:text-[22px]! max-[521px]:[&_.brand-name_>_span]:hidden! max-[521px]:[&_.brand-mark]:w-7! max-[521px]:[&_.brand-mark]:h-12!">
        <Brand />
        <nav
          className="main-nav flex gap-[30px] items-center text-[13px] font-medium [&_a]:[transition:color_0.2s] [&_a:hover]:text-[color:var(--brand-strong)] max-[1101px]:gap-5 max-[1101px]:text-[12px] max-[801px]:hidden"
          aria-label="منوی اصلی"
        >
          <Link href="/#about">دربارهٔ بالکن</Link>
          <Link href="/#product-preview">نگاهی به سامانه</Link>
          <Link href="/#building-request">درخواست راه‌اندازی</Link>
          <Link href="/#faq">پرسش‌های متداول</Link>
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <LoginAction header hasToken={hasToken} />
        </div>
      </div>
    </header>
  );
}
