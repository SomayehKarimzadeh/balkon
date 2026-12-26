import { redirect } from "next/navigation";
import { restoreSession } from "@/services/server/contexts.service";
import { routes } from "@/config/routes";
import { ContextSelectionDialog } from "@/features/auth/context-selection-dialog";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Layers3 } from "lucide-react";
import Image from "next/image";
import { brandAssets } from "@/lib/brand";
import { LoginForm } from "@/features/auth/login-form";
import { DemoLoginForm } from "@/features/auth/demo-login-form";
import styles from "@/features/auth/login.module.css";

export const metadata: Metadata = {
  title: "ورود به سامانه",
  description: "درخواست کد تأیید پیامکی برای ورود به سامانهٔ مدیریت ساختمان بالکن.",
  robots: { index: false, follow: true },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const params = await searchParams;
  const demo = process.env.DEMO_LOGIN_ENABLED === "true" && params.mode !== "live";
  const session = await restoreSession();
  const mode = session?.selection?.selectedContext.mode;
  if (mode === "MANAGEMENT" || mode === "RESIDENT") {
    redirect(routes.panel(mode === "MANAGEMENT" ? "manager" : "resident"));
  }
  if (session)
    return (
      <main id="main-content">
        <ContextSelectionDialog initialData={session.state} />
      </main>
    );
  return (
    <main id="main-content" className={`container ${styles.page}`}>
      <div className={styles.layout}>
        <section className={styles.formPanel} aria-labelledby="login-title">
          <Link href="/" className={styles.backLink}>
            بازگشت به صفحهٔ اصلی <ArrowLeft size={16} aria-hidden="true" />
          </Link>
          <div className={styles.heading}>
            <span className="section-label">ورود به حساب کاربری</span>
            <h1 id="login-title">به بالکن خوش آمدید</h1>
            <p>
              {demo
                ? "برای دیدن نسخهٔ آزمایشی، شماره موبایل و نقش خود را انتخاب کنید."
                : "با کد پیامکی یا رمز عبور وارد حساب خود شوید."}
            </p>
          </div>
          {demo ? <DemoLoginForm /> : <LoginForm />}
          <p className={styles.demoLink}>
            می‌خواهید اول با بالکن آشنا شوید؟{" "}
            <Link href="/demo">
              مشاهدهٔ دمو <ArrowLeft size={14} aria-hidden="true" />
            </Link>
          </p>
        </section>
        <aside className={styles.introPanel} aria-labelledby="login-intro-title">
          <div className={styles.introTop}>
            <span className={styles.introBadge}>
              <span />
              برای مدیران و همسایه‌ها
            </span>
            <span className={styles.introEnglish}>BALKON / WELCOME</span>
          </div>
          <div className={styles.buildingArt} aria-hidden="true">
            <div className={styles.artHalo} />
            <div className={styles.logoCard}>
              <Image {...brandAssets.logo} alt="" className={styles.fullLogo} sizes="150px" />
            </div>
          </div>
          <div className={styles.introCopy}>
            <span>یک فضای مشترک، برای نظم بیشتر</span>
            <h2 id="login-intro-title">
              همسایگی بهتر،
              <br />
              از اینجا شروع می‌شود.
            </h2>
            <p>
              بالکن را برای ساده‌تر شدن امور ساختمان و ارتباط نزدیک‌تر مدیران و ساکنان می‌سازیم.
            </p>
          </div>
          <div className={styles.introBottom}>
            <Layers3 size={18} aria-hidden="true" />
            <span>مدیریت منظم، زندگی آسوده‌تر</span>
            <span className={styles.introDot} />
          </div>
        </aside>
      </div>
    </main>
  );
}
