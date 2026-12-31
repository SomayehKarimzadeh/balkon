import { redirect } from "next/navigation";
import { restoreSession } from "@/services/server/contexts.service";
import { routes } from "@/config/routes";
import { ContextSelectionDialog } from "@/features/auth/contexts/context-selection-dialog";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Layers3 } from "lucide-react";
import Image from "next/image";
import { brandAssets } from "@/lib/brand";
import { LoginForm } from "@/features/auth/login/login-form";
import { DemoLoginForm } from "@/features/auth/login/demo-login-form";
export const metadata: Metadata = {
  title: "ورود به سامانه",
  description: "درخواست کد تأیید پیامکی برای ورود به سامانهٔ مدیریت ساختمان بالکن.",
  robots: { index: false, follow: true },
};
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    mode?: string;
  }>;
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
    <main
      id="main-content"
      className="ui-public-container w-[min(1200px,_calc(100%_-_96px))] mx-auto max-[1101px]:w-[calc(100%_-_64px)] max-[801px]:w-[calc(100%_-_40px)] max-[521px]:w-[calc(100%_-_36px)] [padding-block:48px_64px] max-[801px]:[padding-block:35px_48px] max-[521px]:[padding-block:22px_35px]"
    >
      <div className="grid grid-cols-[1.05fr_1fr] min-h-[660px] max-w-[1080px] mx-auto [border:1px_solid_var(--line)] rounded-[20px] overflow-hidden [box-shadow:0_15px_55px_#0b2b4c08] max-[801px]:grid-cols-[1fr] max-[801px]:max-w-[510px] max-[801px]:min-h-[0] max-[521px]:rounded-[13px]">
        <section
          className="py-8 px-12 bg-surface max-[1101px]:px-[30px] max-[801px]:[padding:28px_35px_30px] max-[521px]:[padding:22px_20px_25px]"
          aria-labelledby="login-title"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-[9px] text-muted text-[11px] [&:hover]:text-[color:var(--brand-strong)]"
          >
            <ArrowRight size={16} aria-hidden="true" /> بازگشت به صفحهٔ اصلی
          </Link>
          <div className="mt-7 [&_h1]:text-[30px] [&_h1]:font-extrabold [&_h1]:tracking-[-0.8px] [&_h1]:leading-[1.8] [&_h1]:mt-[6px] [&_>_p]:text-[12px] [&_>_p]:text-muted [&_>_p]:mt-[7px] [&_>_p]:leading-[2] max-[1101px]:[&_h1]:text-[27px] max-[801px]:[&_h1]:text-[30px] max-[521px]:mt-6 max-[521px]:[&_h1]:text-[25px] max-[521px]:[&_>_p]:text-[11px]">
            <span className="section-label inline-flex items-center gap-[9px] text-[color:var(--brand-strong)] text-[12px] [font-weight:550]">
              ورود به حساب کاربری
            </span>
            <h1 id="login-title">به بالکن خوش آمدید</h1>
            <p>
              {demo
                ? "برای دیدن نسخهٔ آزمایشی، شماره موبایل و نقش خود را انتخاب کنید."
                : "با کد پیامکی یا رمز عبور وارد حساب خود شوید."}
            </p>
          </div>
          {demo ? <DemoLoginForm /> : <LoginForm />}
          <p className="[&_a:hover]:text-[color:var(--brand-strong)] flex items-center justify-center gap-y-[5px] gap-x-2 flex-wrap [border-top:1px_solid_var(--line)] pt-5 mt-[27px] text-muted text-[10px] [&_a]:inline-flex [&_a]:items-center [&_a]:gap-[7px] [&_a]:text-[color:var(--brand-strong)] [&_a]:font-semibold">
            می‌خواهید اول با بالکن آشنا شوید؟{" "}
            <Link href="/demo">
              مشاهدهٔ دمو <ArrowLeft size={14} aria-hidden="true" />
            </Link>
          </p>
        </section>
        <aside
          className="[background:var(--brand-deep)] text-white flex flex-col py-[30px] px-[35px] relative [isolation:isolate] overflow-hidden [&::before]:content-[''] [&::before]:absolute [&::before]:[inset:0] [&::before]:z-[-1] [&::before]:opacity-[0.8] [&::before]:[background-image:linear-gradient(#ffffff04_1px,_transparent_1px),_linear-gradient(90deg,_#ffffff04_1px,_transparent_1px),_radial-gradient(ellipse_at_30%_30%,_#c6a05a20,_transparent_60%)] [&::before]:[background-size:36px_36px,_36px_36px,_100%_100%] max-[1101px]:px-7 max-[801px]:hidden"
          aria-labelledby="login-intro-title"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-[7px] text-[10px] text-[color:#dce5ef] [&_>_span]:w-[5px] [&_>_span]:h-[5px] [&_>_span]:rounded-[50%] [&_>_span]:[background:#d8b774]">
              <span />
              برای مدیران و همسایه‌ها
            </span>
            <span className="font-sans text-[7px] tracking-[1.5px] text-[color:#bfd0e3] [direction:ltr] max-[1101px]:hidden">
              BALKON / WELCOME
            </span>
          </div>
          <div
            className="grid place-items-center relative min-h-[290px] [margin-block:25px_6px]"
            aria-hidden="true"
          >
            <div className="absolute w-[215px] h-[215px] [border:1px_solid_#c6a05a2e] [background:#c6a05a08] rounded-[50%] [outline:1px_solid_#c6a05a15] [outline-offset:22px]" />
            <div className="relative grid place-items-center py-[15px] px-8 [background:var(--surface-soft)] [border:1px_solid_var(--line)] rounded-[18px] [box-shadow:0_16px_40px_#03142630]">
              <Image
                {...brandAssets.logo}
                alt=""
                className="w-[auto] h-[250px] [object-fit:contain]"
                sizes="150px"
              />
            </div>
          </div>
          <div className="mt-[15px] [&_>_span]:text-[11px] [&_>_span]:text-[color:#e2c58d] [&_h2]:text-[31px] [&_h2]:[font-weight:750] [&_h2]:leading-[1.8] [&_h2]:mt-[13px] [&_p]:max-w-[320px] [&_p]:mt-[14px] [&_p]:text-[12px] [&_p]:leading-[2.2] [&_p]:text-[color:#dce5ef] max-[1101px]:[&_h2]:text-[29px]">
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
          <div className="mt-auto pt-7 flex items-center gap-[9px] text-[color:#dce5ef] text-[10px] [&_>_svg]:text-[color:#e2c58d]">
            <Layers3 size={18} aria-hidden="true" />
            <span>مدیریت منظم، زندگی آسوده‌تر</span>
            <span className="w-[5px] h-[5px] rounded-[50%] [background:#d8b774] ms-auto" />
          </div>
        </aside>
      </div>
    </main>
  );
}
