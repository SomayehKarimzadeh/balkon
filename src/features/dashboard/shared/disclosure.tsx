"use client";
import { useEffect, useRef } from "react";
import { ChevronLeft, type LucideIcon } from "lucide-react";
import { IconTile } from "./ui";
export function Disclosure({
  id,
  title,
  description,
  icon,
  children,
}: {
  id?: string;
  title: string;
  description?: string;
  icon?: LucideIcon;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (!id) return;
    const reveal = () => {
      if (window.location.hash === `#${id}` && ref.current) {
        ref.current.open = true;
        ref.current.scrollIntoView({ block: "nearest" });
      }
    };
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, [id]);
  return (
    <details
      ref={ref}
      id={id}
      className="ui-workspace-disclosure bg-white [scroll-margin-top:20px] [&_+_.ui-workspace-disclosure]:[border-top:1px_solid_var(--border)] [&_summary]:list-none [&_summary]:flex [&_summary]:gap-3 [&_summary]:items-center [&_summary]:p-[17px] [&_summary]:min-h-[71px] [&_summary]:cursor-pointer [&_summary::-webkit-details-marker]:hidden [&_summary_>_span:not(.ui-workspace-iconTile)]:flex-1 [&_summary_>_span:not(.ui-workspace-iconTile)]:min-w-0 [&_summary_strong]:text-[12px] [&_summary_strong]:[font-weight:550] [&_summary_strong]:block [&_summary_small]:text-[10px] [&_summary_small]:text-[color:var(--secondary)] [&_summary_small]:block [&_summary_small]:mt-[3px] [&_.ui-workspace-iconTile]:w-[35px] [&_.ui-workspace-iconTile]:h-[35px] [&_.ui-workspace-iconTile]:rounded-[9px] [&_.ui-workspace-iconTile_svg]:w-[18px] [&[open]_.ui-workspace-disclosureArrow]:[transform:rotate(-90deg)] [&[open]_summary_strong]:text-brand max-[768px]:[&_summary]:py-4 max-[768px]:[&_summary]:px-[14px] max-[768px]:[&_summary]:gap-[10px]"
    >
      <summary>
        {icon && <IconTile icon={icon} />}
        <span>
          <strong>{title}</strong>
          {description && <small>{description}</small>}
        </span>
        <ChevronLeft
          size={18}
          className="ui-workspace-disclosureArrow text-[color:#9aa6b5] shrink-0 [transition:transform_0.2s]"
          aria-hidden="true"
        />
      </summary>
      <div className="[margin:0_17px_17px] [background:#f7f9fc] [border:1px_solid_#edf1f6] rounded-[10px] p-4 text-[12px] leading-[2.1] text-[color:#63758a] [&_p_+_p]:mt-[7px] [&_ul]:ps-[18px] [&_ul]:my-[3px] [&_ul]:mx-0 [&_.ui-workspace-row]:[border-color:#e6ecf3] max-[768px]:mx-[13px] max-[768px]:p-[13px] max-[768px]:text-[11px]">
        {children}
      </div>
    </details>
  );
}
