import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { cookies } from "next/headers";
import "./globals.css";
import { site } from "@/lib/site";
import { PwaRuntime } from "@/features/pwa/pwa-runtime";
import { pwa } from "@/lib/pwa";
import { QueryProvider } from "@/providers/query-provider";
import { ThemeProvider } from "@/providers/theme-provider";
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
export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const theme = (await cookies()).get("balkon_theme")?.value === "dark" ? "dark" : "light";
  return (
    <html
      lang="fa"
      dir="rtl"
      className={estedad.variable}
      data-theme={theme}
      data-scroll-behavior="smooth"
    >
      <body>
        <a
          className="skip-link fixed [top:-100px] [right:20px] z-[20] [background:var(--brand-deep)] text-white py-3 px-5 rounded-[8px] [&:focus]:[top:12px]"
          href="#main-content"
        >
          رفتن به محتوای اصلی
        </a>
        <PwaRuntime />
        <ThemeProvider initialTheme={theme}>
          <QueryProvider>{children}</QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
