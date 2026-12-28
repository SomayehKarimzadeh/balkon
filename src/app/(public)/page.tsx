import type { Metadata } from "next";
import { site } from "@/lib/site";
import { Hero } from "@/features/landing/hero/hero";
import { About } from "@/features/landing/about/about";
import { DemoBanner } from "@/features/landing/demo/demo-banner";
import { Faq } from "@/features/landing/faq/faq";
import { BuildingInquiry } from "@/features/landing/inquiry/building-inquiry";
import { redirect } from "next/navigation";
import { restoreSession } from "@/services/server/contexts.service";
import { routes } from "@/config/routes";

const image = "/icons/icon-512.png";
export const metadata: Metadata = site.url
  ? {
      alternates: { canonical: site.url },
      openGraph: {
        type: "website",
        locale: "fa_IR",
        siteName: site.name,
        title: site.title,
        description: site.description,
        url: site.url,
        images: [{ url: image, width: 512, height: 512, alt: site.name }],
      },
      twitter: {
        card: "summary",
        title: site.title,
        description: site.description,
        images: [image],
      },
    }
  : {};

const website = site.url && {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: site.name,
  url: site.url.href,
  inLanguage: "fa-IR",
  description: site.description,
};

export default async function Home() {
  const session = await restoreSession();
  const mode = session?.selection?.selectedContext.mode;
  if (mode === "MANAGEMENT" || mode === "RESIDENT")
    redirect(routes.panel(mode === "MANAGEMENT" ? "manager" : "resident"));
  if (session) redirect("/login?mode=live");
  return (
    <main id="main-content">
      {website && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(website).replace(/</g, "\\u003c") }}
        />
      )}
      <Hero />
      <About />
      <BuildingInquiry />
      <DemoBanner />
      <Faq />
    </main>
  );
}
