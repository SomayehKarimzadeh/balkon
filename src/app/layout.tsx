import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { site } from "@/lib/site";
import { PwaRuntime } from "@/features/pwa/pwa-runtime";
import { pwa } from "@/lib/pwa";
import { QueryProvider } from "@/providers/query-provider";
const estedad = localFont({
  src: [
    { path: "./fonts/Estedad-Medium.ttf", weight: "500", style: "normal" },
    { path: "./fonts/Estedad-Bold.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-estedad",
  display: "swap",
});
export const metadata: Metadata = {
  metadataBase: site.url,
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  appleWebApp: { capable: true, title: site.name, statusBarStyle: "default" },
  icons: { apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }] },
  formatDetection: { telephone: false },
  robots: { index: Boolean(site.url), follow: true },
};
export const viewport: Viewport = { themeColor: pwa.themeColor };
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className={estedad.variable} data-scroll-behavior="smooth">
      <body>
        <a
          className="skip-link fixed [top:-100px] [right:20px] z-[20] [background:var(--brand-deep)] text-white py-3 px-5 rounded-[8px] [&:focus]:[top:12px]"
          href="#main-content"
        >
          رفتن به محتوای اصلی
        </a>
        <PwaRuntime />
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
