import { WorkspaceShell } from "@/features/dashboard/workspace-shell";
export default function Layout({ children }: { children: React.ReactNode }) {
  return <WorkspaceShell role="manager">{children}</WorkspaceShell>;
}
