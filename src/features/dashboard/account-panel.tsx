"use client";
import { FinanceSummary, FinanceBalanceNumbers } from "./finance-summary";
import { FinanceCollection } from "./finance-collection";
import { SetupEntry } from "./setup-entry";
import readable from "./readable-panel.module.css";
import more from "./more-panel.module.css";
import { ManagerOverview, type PanelTicket, type Destination } from "./manager-overview";
import { initialTickets } from "./demo-data";
import { Ledger, type Movement } from "./trial-ledger";
import Link from "next/link";
import { Brand } from "@/components/layout/brand";
import { panelAccess } from "./panel-access";
import { PlanFeatures } from "./plan-features";
import { useEffect, useRef, useState } from "react";
import {
  Bell,
  CalendarDays,
  House,
  Building2,
  Wallet,
  MessagesSquare,
  Ellipsis,
  ChevronDown,
  UserRound,
  ArrowLeft,
  Search,
  Check,
  LockKeyhole,
} from "lucide-react";
import { ContextSelectionDialog } from "@/features/auth/context-selection-dialog";
import { LogoutButton } from "@/features/auth/logout-dialog";
import { normalizeDigits } from "@/features/auth/validation";
import { routes } from "@/config/routes";
import { roleLabel, type SelectedContext } from "@/types/building-context";
import { building, residents, units, notices, formatNumber as fa, debtors } from "./demo-data";

const sections = [
  { key: "home", title: "خانه", icon: House },
  { key: "building", title: "ساختمان", icon: Building2 },
  { key: "finance", title: "امور مالی", icon: Wallet },
  { key: "tickets", title: "درخواست‌ها", icon: MessagesSquare },
  { key: "more", title: "بیشتر", icon: Ellipsis },
] as const;
type Tab = (typeof sections)[number]["key"];
const box = "rounded-2xl border border-slate-200 bg-white p-4 shadow-sm";
const primary =
  "flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm! font-semibold! text-white hover:bg-slate-800 disabled:opacity-50";
const field = "w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2 text-base!";

export function AccountPanel({
  data,
  children,
}: {
  data: SelectedContext;
  children?: React.ReactNode;
}) {
  // Apply the selection immediately while Next.js loads the new server snapshot.
  const [change, setChange] = useState<{ source: SelectedContext; selection: SelectedContext }>();
  const current = change?.source === data ? change.selection : data;
  return (
    <PanelWorkspace
      key={current.selectedContext.contextCode}
      data={current}
      buildingStats={current === data ? children : null}
      onSwitch={(selection) => setChange({ source: data, selection })}
    />
  );
}

function PanelWorkspace({
  buildingStats,
  data,
  onSwitch,
}: {
  data: SelectedContext;
  buildingStats: React.ReactNode;
  onSwitch: (value: SelectedContext) => void;
}) {
  const manager = data.selectedContext.mode === "MANAGEMENT";
  const [preview, setPreview] = useState<Tab>();
  const [picker, setPicker] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const refresh = () => setNow(Date.now());
    const timer = window.setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  const permissions = panelAccess(data, now);
  const [tab, setTab] = useState<Tab>("home");
  const [entries, setEntries] = useState<Movement[]>([]);
  const [paid, setPaid] = useState(false);
  const [tickets, setTickets] = useState<PanelTicket[]>(() =>
    manager
      ? initialTickets
          .filter((t) => t.status !== "بسته شده")
          .map((t) => ({
            title: t.title,
            done: false,
            status: t.status,
            urgent: t.urgent,
            unit: t.unit,
          }))
      : [{ title: "نشتی لوله پارکینگ", done: false }],
  );
  const [destination, setDestination] = useState<Destination>();
  const [ticketIndex, setTicketIndex] = useState<number>();
  function go(to: Destination, index?: number) {
    if (
      !can(
        to === "tickets"
          ? "tickets"
          : to === "building" || to === "notice"
            ? "building"
            : "finance",
      )
    )
      return;
    if (to === "debtors" && !permissions.reports) return;
    if ((to === "income" || to === "expense") && !permissions[to]) return;
    setDestination(to);
    setTicketIndex(index);
    setTab(
      to === "tickets" ? "tickets" : to === "building" || to === "notice" ? "building" : "finance",
    );
    requestAnimationFrame(() => {
      const target =
        to === "debtors"
          ? "dues-list"
          : to === "building"
            ? "unit-list"
            : index !== undefined && index >= 0
              ? "request-" + index
              : undefined;
      if (target) document.getElementById(target)?.scrollIntoView({ block: "center" });
      else window.scrollTo(0, 0);
      if (to === "notice")
        document.querySelector<HTMLInputElement>('#main-content input[name="title"]')?.focus();
    });
  }
  const [posts, setPosts] = useState(notices.map((n) => ({ title: n.title, text: n.text })));
  const [search, setSearch] = useState("");
  const menu = sections
    .map((item, i) => {
      const entry = data.navigation?.find((n) => n.key === item.key);
      const enabled =
        item.key === "home" || item.key === "more"
          ? entry?.enabled !== false
          : permissions[item.key];
      return {
        ...item,
        enabled,
        title: entry?.titleFa || item.title,
        order: entry?.order ?? (i + 1) * 10,
      };
    })
    .sort((a, b) => a.order - b.order);
  const locked = menu.find((item) => item.key === preview && !item.enabled);
  const can = (key: Tab) => menu.some((n) => n.key === key && n.enabled);
  const current = can(tab) ? tab : menu.find((n) => n.enabled)?.key;
  const overview =
    manager &&
    current === "home" &&
    (can("finance") || can("tickets") || permissions.buildingDetails);
  const money = manager
    ? building.balance + entries.reduce((sum, c) => sum + c.delta, 0)
    : paid
      ? 0
      : residents.tenant.debt;
  const unitList = units.filter((u) =>
    [String(u.number), u.name].join(" ").includes(normalizeDigits(search.trim())),
  );
  const access = <PlanFeatures data={data} access={permissions} />;
  const summary = (
    <div className="rounded-2xl bg-gradient-to-bl from-[#184971] to-[#09233f] p-4 text-white shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm">{manager ? "موجودی صندوق" : "بدهی واحد"}</h2>
        <span className="rounded-full bg-white/15 px-2 py-1 text-xs">آزمایشی</span>
      </div>
      <p className="my-2 text-2xl font-extrabold tabular-nums sm:text-3xl">
        {fa(money)} <span className="text-sm font-normal">تومان</span>
      </p>
      {current === "home" ? (
        <button
          className="mt-1 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-white text-sm! font-bold! text-brand"
          onClick={() => setTab("finance")}
        >
          {manager ? "ثبت هزینه یا دریافت" : "مشاهده صورت‌حساب"}
          <ArrowLeft size={17} />
        </button>
      ) : manager ? (
        permissions.reports && (
          <p className="text-sm">مطالبات {fa(debtors.reduce((n, d) => n + d.amount, 0))} تومان</p>
        )
      ) : (
        <p>{paid ? "تسویه آزمایشی انجام شد" : residents.tenant.charge}</p>
      )}
    </div>
  );
  return (
    <div
      dir="rtl"
      className={`${readable.panel} min-h-dvh bg-[#f3f6fa] text-ink [--border:#e4e9ef] [--secondary:#586b80] [--positive:#148264] [--negative:#aa3030]`}
    >
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1500px] items-center gap-2 px-3 py-2 sm:px-6 sm:py-3">
          <div className="flex shrink-0 items-center border-e border-slate-200 pe-2 sm:me-2 sm:pe-5 [&_.brand-mark]:h-12! [&_.brand-mark_img]:h-12! [&_.brand-name]:text-2xl! max-sm:[&_.brand-name]:hidden!">
            <Brand />
          </div>
          <button
            id="dashboard-context"
            aria-label="تغییر ساختمان و نقش"
            onClick={() => setPicker(true)}
            className="flex min-h-12 min-w-0 flex-1 items-center gap-2 text-start"
          >
            <span className="min-w-0">
              <strong className="line-clamp-2 text-sm leading-5 [overflow-wrap:anywhere]">
                {data.selectedContext.displayName}
              </strong>
              <span className="block text-xs text-muted">
                <span className="hidden sm:inline">{roleLabel(data.selectedContext)} · </span>تغییر
                ساختمان یا نقش
              </span>
            </span>
            <ChevronDown size={16} className="shrink-0" />
          </button>
          {manager && (
            <span className="hidden items-center gap-2 px-4 text-xs text-muted md:flex">
              <CalendarDays size={16} />
              <span suppressHydrationWarning>
                {new Intl.DateTimeFormat("fa-IR", {
                  timeZone: "Asia/Tehran",
                  dateStyle: "long",
                }).format(new Date())}
              </span>
            </span>
          )}
          {manager && can("tickets") && (
            <button
              aria-label="درخواست‌های فوری"
              className="relative grid size-11 shrink-0 place-items-center rounded-xl border border-slate-200 text-brand hover:bg-slate-50"
              onClick={() =>
                go(
                  "tickets",
                  tickets.findIndex((t) => t.urgent && !t.done),
                )
              }
            >
              <Bell size={19} />
              {tickets.some((t) => t.urgent && !t.done) && (
                <span className="absolute end-2 top-2 size-2 rounded-full bg-red-500 ring-2 ring-white" />
              )}
            </button>
          )}
          <Link
            href={routes.profile}
            aria-label="مشاهده پروفایل حساب کاربری"
            className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl bg-slate-100 px-2 text-sm text-brand"
          >
            <UserRound size={20} />
            <span className="hidden sm:block">{data.person?.displayName || "پروفایل"}</span>
          </Link>
        </div>
      </header>
      <main
        id="main-content"
        className={
          "mx-auto grid grid-cols-1 gap-3 px-3 pt-3 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-6 sm:pt-4 " +
          (overview
            ? "max-w-[1320px] [&_h2]:font-bold!"
            : current === "more"
              ? "max-w-6xl"
              : "max-w-4xl")
        }
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-4">
            <h1 className="text-base font-extrabold sm:text-lg">
              {overview
                ? "امروز در ساختمان"
                : menu.find((n) => n.key === current)?.title || "حساب من"}
            </h1>
          </div>
          {current === "home" && can("more") && (
            <button
              onClick={() => setTab("more")}
              className="min-h-11 shrink-0 rounded-xl border border-slate-200 bg-white px-3 text-xs! font-bold! text-brand"
            >
              طرح {permissions.planName}
            </button>
          )}
        </div>
        {current === "home" && !overview && buildingStats}
        {manager && current === "finance" && permissions.financeSummary && (
          <FinanceSummary contextCode={data.selectedContext.contextCode} />
        )}
        {manager && current === "home" && !overview && <SetupEntry />}
        {!overview &&
          (current === "finance" ||
            current === "tickets" ||
            (current === "building" && permissions.buildingDetails) ||
            (current === "home" &&
              menu.some((n) => n.enabled && !["home", "more"].includes(n.key)))) && (
            <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs leading-6 text-amber-900">
              <b>آزمایشی</b> · این اطلاعات نمونه‌اند. با تازه‌کردن صفحه، تغییرات پاک می‌شوند.
            </p>
          )}
        {overview && (
          <>
            <ManagerOverview
              buildingStats={buildingStats}
              setup={<SetupEntry compact />}
              finance={can("finance")}
              access={permissions}
              support={can("tickets")}
              units={permissions.buildingDetails}
              financeSummary={
                permissions.financeSummary ? (
                  <FinanceBalanceNumbers contextCode={data.selectedContext.contextCode} />
                ) : null
              }
              entries={entries}
              tickets={tickets}
              latest={posts[0]?.title}
              go={go}
            />
          </>
        )}
        {!overview && current === "home" && (
          <>
            {can("finance") && summary}
            {can("building") || can("tickets") ? (
              <div className="grid grid-cols-2 gap-2">
                {menu
                  .filter((n) => n.enabled && (n.key === "building" || n.key === "tickets"))
                  .map((n) => (
                    <button
                      key={n.key}
                      onClick={() => setTab(n.key)}
                      className={
                        box + " flex min-h-20 flex-col items-start gap-1 text-sm! font-bold!"
                      }
                    >
                      <n.icon size={20} className="text-brand" />
                      {n.key === "building"
                        ? manager
                          ? permissions.buildingDetails
                            ? "واحدها و اطلاعیه‌ها"
                            : n.title
                          : permissions.buildingDetails
                            ? "اطلاعیه‌ها"
                            : n.title
                        : manager
                          ? "درخواست‌های باز · " + fa(tickets.filter((t) => !t.done).length)
                          : "ثبت درخواست"}
                    </button>
                  ))}
              </div>
            ) : null}
            {permissions.buildingDetails && posts[0] && (
              <button className={box + " text-start"} onClick={() => setTab("building")}>
                <span className="text-xs text-muted">تازه‌ترین اطلاعیه</span>
                <strong className="block text-sm [overflow-wrap:anywhere]">{posts[0].title}</strong>
              </button>
            )}
            {!can("finance") && !can("building") && !can("tickets") && access}
          </>
        )}
        {current === "finance" && (
          <>
            {summary}
            {manager && can("finance") && <FinanceCollection access={permissions} go={go} />}
            {manager ? (
              <Ledger
                access={permissions}
                initialMode={destination}
                entries={entries}
                update={setEntries}
              />
            ) : (
              <button
                disabled={!permissions.payments}
                className={primary}
                onClick={() => setPaid(!paid)}
              >
                {paid ? "لغو پرداخت آزمایشی" : "شبیه‌سازی پرداخت · بدون انتقال وجه"}
              </button>
            )}
          </>
        )}
        {current === "building" && !permissions.buildingDetails && <>{buildingStats}</>}
        {current === "building" && permissions.buildingDetails && (
          <>
            <section className={box}>
              <h2 className="mb-2 font-bold">تابلوی اعلانات آزمایشی</h2>
              {manager && (
                <Entry
                  label="افزودن اطلاعیه"
                  save={(title) => setPosts([{ title, text: "" }, ...posts])}
                />
              )}
              {posts.map((n, i) => (
                <details
                  key={i + n.title}
                  className="border-t border-slate-100 py-3 text-sm [overflow-wrap:anywhere]"
                >
                  <summary className="font-semibold">{n.title}</summary>
                  <p className="mt-2 text-muted">
                    {n.text || "این اطلاعیه فقط در نسخهٔ آزمایشی دیده می‌شود."}
                  </p>
                </details>
              ))}
            </section>
            {manager && permissions.unitDetails && (
              <section id="unit-list" className={box}>
                <h2 className="font-bold">فهرست واحدها · {fa(unitList.length)}</h2>
                <label className="my-2 flex items-center gap-2">
                  <Search size={18} />
                  <input
                    type="search"
                    aria-label="نام ساکن یا شماره واحد"
                    placeholder="نام ساکن یا شماره واحد"
                    className={field}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </label>
                <div className="max-h-60 overflow-y-auto">
                  {unitList.map((u) => (
                    <div
                      key={u.number}
                      className="flex justify-between border-b border-slate-100 py-2 text-sm"
                    >
                      <span>واحد {fa(u.number)}</span>
                      <span>{u.name || u.occupancy}</span>
                    </div>
                  ))}
                  {!unitList.length && <p>واحدی پیدا نشد. نام ساکن یا شماره واحد را بررسی کنید.</p>}
                </div>
              </section>
            )}
          </>
        )}
        {current === "tickets" && (
          <section className={box}>
            <h2 className="mb-3 font-bold">پیگیری درخواست‌های آزمایشی</h2>
            <Entry
              label="ثبت درخواست"
              save={(title) => setTickets([{ title, done: false }, ...tickets])}
            />
            {tickets.map((ticket, i) => (
              <div
                key={i}
                id={"request-" + i}
                className={
                  "flex items-center justify-between gap-2 border-t border-slate-100 py-3 text-sm " +
                  (i === ticketIndex ? "rounded-lg bg-blue-50 px-2" : "")
                }
              >
                <div className="min-w-0 [overflow-wrap:anywhere]">
                  {ticket.title}
                  <p className={ticket.done ? "text-emerald-700" : "text-amber-800"}>
                    {ticket.done
                      ? "رسیدگی شد"
                      : (ticket.urgent ? "فوری · " : "") + (ticket.status || "باز")}{" "}
                    {ticket.unit ? " · واحد " + fa(ticket.unit) : ""}
                  </p>
                </div>
                {manager && (
                  <button
                    className="flex min-h-11 shrink-0 items-center gap-1 rounded-xl bg-slate-100 px-2 text-xs!"
                    onClick={() =>
                      setTickets(tickets.map((t, j) => (i === j ? { ...t, done: !t.done } : t)))
                    }
                  >
                    <Check size={16} />
                    {ticket.done ? "بازگشایی" : "بستن درخواست"}
                  </button>
                )}
              </div>
            ))}
          </section>
        )}
        {(current === "more" || !current) && (
          <div className={more.layout}>
            {access}
            <section className={`${more.card} ${more.account}`} aria-label="تنظیمات حساب">
              <h2 className="font-bold">حساب کاربری</h2>
              <Link className={more.accountRow} href={routes.profile}>
                <span className={more.accountIcon}>
                  <UserRound size={22} aria-hidden="true" />
                </span>
                <span className={more.accountText}>
                  <strong>پروفایل من</strong>
                  <small>مشاهده و ویرایش اطلاعات شخصی</small>
                </span>
                <ArrowLeft size={18} aria-hidden="true" />
              </Link>
              <button
                type="button"
                className={more.accountRow}
                onClick={() => setPicker(true)}
                aria-haspopup="dialog"
              >
                <span className={more.accountIcon}>
                  <Building2 size={22} aria-hidden="true" />
                </span>
                <span className={more.accountText}>
                  <strong>تغییر ساختمان یا نقش</strong>
                  <small>انتخاب ساختمان و مسئولیت فعال</small>
                </span>
                <ArrowLeft size={18} aria-hidden="true" />
              </button>
              <div className={more.logoutArea}>
                <LogoutButton />
              </div>
            </section>
          </div>
        )}
      </main>
      {menu.length > 0 && (
        <nav
          aria-label="منوی پنل"
          className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)]"
        >
          <div className="mx-auto flex max-w-4xl gap-1 p-1.5">
            {menu.map((n) => (
              <button
                key={n.key}
                aria-haspopup={n.enabled ? undefined : "dialog"}
                title={n.enabled ? undefined : "مشاهدهٔ پیش‌نمایش"}
                aria-current={current === n.key ? "page" : undefined}
                className="hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-brand flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl text-[11px]! text-muted aria-[current=page]:bg-blue-50 aria-[current=page]:font-bold! aria-[current=page]:text-brand sm:flex-row sm:gap-3 sm:text-sm!"
                onClick={() => {
                  if (!n.enabled) {
                    setPreview(n.key);
                    return;
                  }
                  setDestination(undefined);
                  setTicketIndex(undefined);
                  setTab(n.key);
                  window.scrollTo(0, 0);
                }}
              >
                <span className="relative">
                  <n.icon size={19} />
                  {!n.enabled && (
                    <LockKeyhole
                      aria-hidden="true"
                      size={14}
                      className="absolute -end-2 -top-1 rounded-full bg-amber-100 p-0.5 text-amber-900 ring-1 ring-white"
                    />
                  )}
                </span>
                <span className="max-w-full truncate">{n.title}</span>
              </button>
            ))}
          </div>
        </nav>
      )}
      {locked && (
        <SectionPreview
          section={locked.key}
          title={locked.title}
          manager={manager}
          close={() => setPreview(undefined)}
          showPlans={
            can("more")
              ? () => {
                  setPreview(undefined);
                  setTab("more");
                  window.scrollTo(0, 0);
                }
              : undefined
          }
        />
      )}
      {picker && (
        <ContextSelectionDialog
          onClose={() => setPicker(false)}
          onSelected={(next) => {
            setPicker(false);
            onSwitch(next);
          }}
        />
      )}
    </div>
  );
}

function Entry({ label, save }: { label: string; save: (title: string) => void }) {
  return (
    <form
      className="mb-3 flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const title = String(new FormData(form).get("title")).trim();
        if (title) {
          save(title);
          form.reset();
        }
      }}
    >
      <input
        name="title"
        className={field}
        required
        maxLength={120}
        pattern=".*[^ ].*"
        placeholder={label === "ثبت درخواست" ? "موضوع درخواست، مثلاً خرابی آسانسور" : "متن اطلاعیه"}
        aria-label={label}
      />
      <button className={primary + " shrink-0"}>ثبت</button>
    </form>
  );
}

function SectionPreview({
  section,
  title,
  manager,
  close,
  showPlans,
}: {
  section: Tab;
  title: string;
  manager: boolean;
  close: () => void;
  showPlans?: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const rows = {
    building: [
      ["مشخصات ساختمان", "۲۴ واحد"],
      ["اطلاعیه‌ها", "سرویس آسانسور"],
      manager ? ["فهرست ساکنان", "۱۸ واحد مسکونی"] : ["مشخصات واحد", "طبقهٔ دوم"],
    ],
    finance: [
      [manager ? "شارژ وصول‌شده" : "شارژ این ماه", manager ? "۹ میلیون تومان" : "۵۰۰ هزار تومان"],
      ["هزینهٔ نظافت", "۳۰۰ هزار تومان"],
      [manager ? "گزارش دریافت‌ها" : "سوابق پرداخت", "ماه جاری"],
    ],
    tickets: [
      ["تعمیر درِ پارکینگ", "ثبت شده"],
      ["نشتی لولهٔ آب", "در حال رسیدگی"],
      ["روشنایی راه‌پله", "انجام شده"],
    ],
    home: [["خلاصهٔ ساختمان", "امروز"]],
    more: [["مشخصات حساب", "پروفایل من"]],
  }[section];

  return (
    <dialog
      ref={ref}
      aria-labelledby="preview-title"
      onCancel={close}
      className="fixed inset-0 m-auto mb-0 max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 text-brand shadow-xl backdrop:bg-slate-950/40 sm:mb-auto sm:rounded-3xl"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 id="preview-title" className="text-lg font-bold">
          {title}
        </h2>
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs">پیش‌نمایش آزمایشی</span>
      </div>
      <ul className="my-4 divide-y divide-slate-200 rounded-2xl bg-slate-50 px-3 text-sm">
        {rows.map(([label, value]) => (
          <li key={label} className="flex items-center justify-between gap-3 py-3">
            <span>{label}</span>
            <span className="text-end text-xs text-muted">{value}</span>
          </li>
        ))}
      </ul>
      <p className="flex items-start gap-2 text-sm leading-6">
        <LockKeyhole size={16} className="mt-1 shrink-0 text-amber-700" />
        این بخش برای نقش و اشتراک فعلی شما فعال نیست.
      </p>
      <div className="mt-4 flex gap-2">
        {showPlans && (
          <button className={primary + " flex-1"} onClick={showPlans}>
            بررسی اشتراک
          </button>
        )}
        <button className="min-h-11 flex-1 rounded-xl border border-slate-200" onClick={close}>
          بستن
        </button>
      </div>
    </dialog>
  );
}
