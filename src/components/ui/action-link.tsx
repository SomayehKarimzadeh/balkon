import Link from "next/link";
import type { ComponentProps } from "react";
type ActionLinkProps = ComponentProps<typeof Link> & {
  variant?: "primary" | "secondary" | "light";
};
const variantClasses = {
  primary:
    "action-link--primary text-[color:var(--on-brand)] [background:var(--brand)] [box-shadow:0_5px_12px_#123b631a] [&:hover]:[background:var(--brand-hover)] [&:hover]:[box-shadow:0_6px_16px_#123b6326]",
  secondary:
    "action-link--secondary text-ink bg-surface [border-color:var(--line)] [&:hover]:[background:var(--surface-soft)]",
  light:
    "action-link--light [background:var(--accent-soft)] text-[color:var(--on-accent-soft)] [&:hover]:[background:var(--accent-hover)]",
};
export function ActionLink({
  variant = "primary",
  className = "",
  children,
  ...props
}: ActionLinkProps) {
  return (
    <Link
      className={`action-link min-h-[53px] py-3 px-[23px] [border:1px_solid_transparent] rounded-[9px] inline-flex items-center justify-center gap-[18px] text-[14px] font-semibold [transition:background_0.2s,_box-shadow_0.2s,_transform_0.2s] [&:hover]:[transform:translateY(-2px)] ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </Link>
  );
}
