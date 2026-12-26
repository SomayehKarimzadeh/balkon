"use client";

import { useEffect, useRef } from "react";
import { ChevronLeft, type LucideIcon } from "lucide-react";
import { IconTile } from "./ui";
import styles from "./workspace.module.css";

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
    <details ref={ref} id={id} className={styles.disclosure}>
      <summary>
        {icon && <IconTile icon={icon} />}
        <span>
          <strong>{title}</strong>
          {description && <small>{description}</small>}
        </span>
        <ChevronLeft size={18} className={styles.disclosureArrow} aria-hidden="true" />
      </summary>
      <div className={styles.detailBody}>{children}</div>
    </details>
  );
}
