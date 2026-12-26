import { cookies } from "next/headers";
import { LoginAction } from "@/features/auth/login-action";
import Link from "next/link";
import { Brand } from "./brand";

export async function SiteHeader() {
  const hasToken = Boolean((await cookies()).get("balkon_token")?.value);
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Brand />
        <nav className="main-nav" aria-label="منوی اصلی">
          <Link href="/#about">دربارهٔ بالکن</Link>
          <Link href="/#preview">نگاهی به سامانه</Link>
          <Link href="/#faq">پرسش‌های متداول</Link>
        </nav>
        <LoginAction header hasToken={hasToken} />
      </div>
    </header>
  );
}
