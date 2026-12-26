"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { RoleSelectionDialog } from "./role-selection-dialog";
import { demoRolePaths, type UserRole } from "./roles";

type RoleSelectionTriggerProps = { children: ReactNode; className?: string };

export function RoleSelectionTrigger({ children, className }: RoleSelectionTriggerProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  function confirmRole(role: UserRole) {
    // This route only selects a public demo; it never creates a session or permission.
    router.push(demoRolePaths[role]);
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        className={className}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        {children}
      </button>
      {open && <RoleSelectionDialog onConfirm={confirmRole} />}
    </>
  );
}
