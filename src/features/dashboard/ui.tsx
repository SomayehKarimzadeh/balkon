import Link from "next/link";
import { ChevronLeft, type LucideIcon } from "lucide-react";
import styles from "./workspace.module.css";

export type Tone = "blue" | "green" | "red" | "gold" | "purple" | "muted";

export function IconTile({ icon: Icon, tone = "blue" }: { icon: LucideIcon; tone?: Tone }) {
  return (
    <span className={`${styles.iconTile} ${styles[tone]}`}>
      <Icon size={22} strokeWidth={1.7} aria-hidden="true" />
    </span>
  );
}

export function Pill({ children, tone = "blue" }: { children: React.ReactNode; tone?: Tone }) {
  return <span className={`${styles.pill} ${styles[tone]}`}>{children}</span>;
}

export function SectionHeading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className={styles.sectionHeading}>
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageHeading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}) {
  return (
    <div className={styles.pageHeading}>
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

export function Panel({
  title,
  icon: Icon,
  action,
  children,
  className = "",
}: {
  title: string;
  icon?: LucideIcon;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`${styles.panel} ${className}`}>
      <div className={styles.panelHeading}>
        <h2>
          {Icon && <Icon size={18} aria-hidden="true" />}
          {title}
        </h2>
        {action}
      </div>
      <div className={styles.panelBody}>{children}</div>
    </section>
  );
}

export function MoreLink({
  href,
  children = "مشاهده همه",
}: {
  href: string;
  children?: React.ReactNode;
}) {
  return (
    <Link className={styles.moreLink} href={href}>
      {children}
      <ChevronLeft size={14} aria-hidden="true" />
    </Link>
  );
}
