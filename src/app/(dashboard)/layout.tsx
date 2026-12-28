import type { Metadata } from "next";
import { cookies } from "next/headers";
import { DemoProvider } from "@/features/dashboard/demo/demo-context";

// These routes are public demonstrations, not authenticated dashboards.
export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

export default async function DemoDashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const jar = await cookies();
  const hasSession = Boolean(jar.get("balkon_token")?.value);
  return <DemoProvider hasSession={hasSession}>{children}</DemoProvider>;
}
