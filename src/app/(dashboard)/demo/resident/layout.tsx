import { WorkspaceShell } from "@/features/dashboard/shell/workspace-shell";
export default function Layout({ children }: { children: React.ReactNode }) {
  return <WorkspaceShell role="resident">{children}</WorkspaceShell>;
}
