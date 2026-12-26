"use client";
import { useEffect, useState, type FormEvent } from "react";
import { ChevronLeft, Plus, Search } from "lucide-react";
import type { DashboardRole } from "@/config/routes";
import { useDemo } from "./demo-context";
import { building, formatNumber, type TicketStatus as Status } from "./demo-data";
import { Modal } from "./modal";
import { PageHeading, Pill } from "./ui";
import { TicketStatus } from "./ticket-status";
import styles from "./workspace.module.css";

function NewTicket({ role, onClose }: { role: DashboardRole; onClose: () => void }) {
  const { resident, setTickets, tickets } = useDemo();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get("title") || "").trim();
    const description = String(data.get("description") || "").trim();
    if (!title || !description) return;
    const id = String(Math.max(...tickets.map((ticket) => Number(ticket.id))) + 1);
    setTickets((previous) => [
      {
        id,
        title,
        description,
        category: String(data.get("category")),
        unit: role === "manager" ? Number(data.get("unit")) : resident.unit,
        author: role === "manager" ? building.manager : resident.name,
        date: "همین حالا · نمایشی",
        urgent: data.get("urgent") === "on",
        status: "باز",
      },
      ...previous,
    ]);
    onClose();
  }
  return (
    <Modal
      title="درخواست جدید"
      description="درخواست در حافظهٔ این پیش‌نمایش ثبت می‌شود."
      onClose={onClose}
    >
      <form onSubmit={submit}>
        <div className={`${styles.dialogBody} ${styles.form}`}>
          <label>
            موضوع درخواست
            <input name="title" required maxLength={100} placeholder="مثلاً خرابی چراغ راهرو" />
          </label>
          <div className={styles.formColumns}>
            <label>
              دسته‌بندی
              <select name="category">
                <option>عمومی</option>
                <option>تأسیسات</option>
                <option>برق</option>
                <option>نظافت</option>
                <option>پیشنهاد</option>
              </select>
            </label>
            {role === "manager" && (
              <label>
                شماره واحد
                <input name="unit" type="number" min="1" max="24" defaultValue="1" required />
              </label>
            )}
          </div>
          <label>
            توضیحات
            <textarea
              name="description"
              required
              maxLength={1000}
              placeholder="مشکل یا پیشنهاد خود را توضیح دهید…"
            />
          </label>
          <label>
            <span>
              <input type="checkbox" name="urgent" /> این درخواست اضطراری است
            </span>
          </label>
        </div>
        <footer className={styles.dialogFooter}>
          <button type="button" className={styles.secondaryButton} onClick={onClose}>
            انصراف
          </button>
          <button type="submit" className={styles.primaryButton}>
            ثبت درخواست نمایشی
          </button>
        </footer>
      </form>
    </Modal>
  );
}

export function TicketsScreen({ role }: { role: DashboardRole }) {
  useEffect(() => {
    function revealTicket() {
      const id = window.location.hash.slice(1);
      if (!id.startsWith("ticket-")) return;
      const detail = document.getElementById(id);
      if (detail instanceof HTMLDetailsElement) {
        detail.open = true;
        detail.scrollIntoView({ block: "nearest" });
      }
    }
    revealTicket();
    window.addEventListener("hashchange", revealTicket);
    return () => window.removeEventListener("hashchange", revealTicket);
  }, []);
  const manager = role === "manager";
  const { tickets, setTickets, resident } = useDemo();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [newTicket, setNewTicket] = useState(false);
  const relevant = tickets.filter((ticket) => manager || ticket.unit === resident.unit);
  const filtered = relevant.filter(
    (ticket) =>
      (filter === "all" ||
        (filter === "closed" ? ticket.status === "بسته شده" : ticket.status !== "بسته شده")) &&
      `${ticket.title} ${ticket.description}`.includes(query.trim()),
  );
  return (
    <>
      <PageHeading
        title="درخواست‌ها"
        subtitle={
          manager
            ? "درخواست‌های ساکنان و پیگیری رسیدگی"
            : "ثبت و پیگیری درخواست‌های مربوط به واحد من"
        }
        action={
          <button
            className={styles.primaryButton}
            onClick={() => setNewTicket(true)}
            aria-label="درخواست جدید"
          >
            <Plus size={17} aria-hidden="true" />
            <span>درخواست جدید</span>
          </button>
        }
      />
      <div className={styles.smallStats} style={{ marginBottom: 20 }}>
        {[
          { title: "باز", count: relevant.filter((ticket) => ticket.status === "باز").length },
          {
            title: "در حال رسیدگی",
            count: relevant.filter((ticket) => !["باز", "بسته شده"].includes(ticket.status)).length,
          },
          {
            title: "بسته شده",
            count: relevant.filter((ticket) => ticket.status === "بسته شده").length,
          },
        ].map((item) => (
          <div key={item.title} className={styles.smallStat}>
            <strong>{formatNumber(item.count)}</strong>
            <small>{item.title}</small>
          </div>
        ))}
      </div>
      <div className={styles.filterBar}>
        <div className={styles.segmented} aria-label="فیلتر درخواست‌ها">
          {[
            { id: "all", label: "همه درخواست‌ها" },
            { id: "open", label: "فعال" },
            { id: "closed", label: "بسته شده" },
          ].map((item) => (
            <button
              key={item.id}
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <label className={styles.searchField}>
          <span className="sr-only">جستجوی درخواست</span>
          <Search size={16} aria-hidden="true" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="جستجو در درخواست‌ها…"
          />
        </label>
      </div>
      <section aria-label={manager ? "کارتابل درخواست‌ها" : "درخواست‌های من"}>
        {filtered.map((ticket) => (
          <details key={ticket.id} id={`ticket-${ticket.id}`} className={styles.ticketDetails}>
            <summary>
              <span className={styles.priorityDot} data-urgent={ticket.urgent} />
              <div className={styles.ticketRowContent}>
                <strong>{ticket.title}</strong>
                <small>
                  واحد {formatNumber(ticket.unit)} · {ticket.category} · {ticket.date}
                </small>
              </div>
              <TicketStatus ticket={ticket} />
              <ChevronLeft size={16} aria-hidden="true" />
            </summary>
            <div className={styles.detailBody}>
              <p>{ticket.description}</p>
              <div className={styles.row}>
                <small>ثبت توسط: {ticket.author}</small>
                <Pill tone="muted">شماره {formatNumber(Number(ticket.id))}</Pill>
              </div>
              {manager && (
                <label>
                  وضعیت نمایشی
                  <select
                    aria-label={`وضعیت درخواست ${ticket.id}`}
                    value={ticket.status}
                    onChange={(event) =>
                      setTickets((previous) =>
                        previous.map((item) =>
                          item.id === ticket.id
                            ? { ...item, status: event.target.value as Status }
                            : item,
                        ),
                      )
                    }
                  >
                    {(
                      [
                        "باز",
                        "در حال بررسی",
                        "در حال انجام",
                        "برنامه‌ریزی شده",
                        "بسته شده",
                      ] as Status[]
                    ).map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          </details>
        ))}
        {!filtered.length && <p className={styles.empty}>درخواستی با این مشخصات پیدا نشد.</p>}
      </section>
      {newTicket && <NewTicket role={role} onClose={() => setNewTicket(false)} />}
    </>
  );
}
