"use client";
import { useEffect, useState, type FormEvent } from "react";
import { ChevronLeft, Plus, Search } from "lucide-react";
import type { DashboardRole } from "@/config/routes";
import { useDemo } from "../demo/demo-context";
import { building, formatNumber, type TicketStatus as Status } from "../demo/demo-data";
import { Modal } from "../shared/modal";
import { PageHeading, Pill } from "../shared/ui";
import { TicketStatus } from "./ticket-status";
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
        <div className="py-[22px] px-[23px] grid gap-5 max-[768px]:py-[17px] max-[768px]:px-4 max-[768px]:gap-4 grid gap-[15px] [&_label]:grid [&_label]:gap-[7px] [&_label]:text-[11px] [&_label]:text-muted [&_input:not([type=checkbox])]:w-full [&_input:not([type=checkbox])]:[border:1px_solid_var(--line)] [&_input:not([type=checkbox])]:rounded-[8px] [&_input:not([type=checkbox])]:py-[10px] [&_input:not([type=checkbox])]:px-3 [&_input:not([type=checkbox])]:[font:inherit] [&_input:not([type=checkbox])]:text-[12px] [&_input:not([type=checkbox])]:bg-surface [&_input:not([type=checkbox])]:text-ink [&_input:not([type=checkbox])]:min-h-[43px] [&_select]:w-full [&_select]:[border:1px_solid_var(--line)] [&_select]:rounded-[8px] [&_select]:py-[10px] [&_select]:px-3 [&_select]:[font:inherit] [&_select]:text-[12px] [&_select]:bg-surface [&_select]:text-ink [&_select]:min-h-[43px] [&_textarea]:w-full [&_textarea]:[border:1px_solid_var(--line)] [&_textarea]:rounded-[8px] [&_textarea]:py-[10px] [&_textarea]:px-3 [&_textarea]:[font:inherit] [&_textarea]:text-[12px] [&_textarea]:bg-surface [&_textarea]:text-ink [&_textarea]:min-h-[100px] [&_textarea]:[resize:vertical] [&_input:focus]:[outline:2px_solid_#577aa938] [&_input:focus]:[border-color:#9cb2ce] [&_select:focus]:[outline:2px_solid_#577aa938] [&_select:focus]:[border-color:#9cb2ce] [&_textarea:focus]:[outline:2px_solid_#577aa938] [&_textarea:focus]:[border-color:#9cb2ce]">
          <label>
            موضوع درخواست
            <input name="title" required maxLength={100} placeholder="مثلاً خرابی چراغ راهرو" />
          </label>
          <div className="grid grid-cols-[1fr_1fr] gap-[13px] max-[768px]:grid-cols-[1fr]">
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
        <footer className="py-[15px] px-[23px] flex items-center justify-end gap-[9px] [border-top:1px_solid_var(--border)] max-[768px]:p-4">
          <button
            type="button"
            className="min-h-[41px] rounded-[9px] py-[9px] px-4 inline-flex items-center justify-center gap-[7px] [font:inherit] text-[11px] [font-weight:550] cursor-pointer text-link! [border:1px_solid_var(--border)] bg-surface [&:hover]:[background:var(--brand-soft)] [&:disabled]:opacity-[0.45] [&:disabled]:cursor-not-allowed"
            onClick={onClose}
          >
            انصراف
          </button>
          <button
            type="submit"
            className="ui-workspace-primaryButton min-h-[41px] rounded-[9px] py-[9px] px-4 inline-flex items-center justify-center gap-[7px] [font:inherit] text-[11px] [font-weight:550] cursor-pointer text-white! [background:var(--brand)] [border:1px_solid_var(--brand)] [&:hover]:[background:var(--brand-hover)] [&:disabled]:opacity-[0.45] [&:disabled]:cursor-not-allowed"
          >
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
            className="ui-workspace-primaryButton min-h-[41px] rounded-[9px] py-[9px] px-4 inline-flex items-center justify-center gap-[7px] [font:inherit] text-[11px] [font-weight:550] cursor-pointer text-white! [background:var(--brand)] [border:1px_solid_var(--brand)] [&:hover]:[background:var(--brand-hover)] [&:disabled]:opacity-[0.45] [&:disabled]:cursor-not-allowed"
            onClick={() => setNewTicket(true)}
            aria-label="درخواست جدید"
          >
            <Plus size={17} aria-hidden="true" />
            <span>درخواست جدید</span>
          </button>
        }
      />
      <div className="grid grid-cols-[repeat(3,_minmax(0,_1fr))] gap-[11px] mb-5">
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
          <div
            key={item.title}
            className="bg-surface [border:1px_solid_var(--border)] py-4 px-3 rounded-[11px] text-center [&_strong]:text-[23px] [&_strong]:font-bold [&_strong]:block [&_small]:text-[10px] [&_small]:text-[color:var(--secondary)] [&_small]:block [&_small]:mt-1 max-[360px]:px-2 max-[360px]:[&_small]:text-[9px]"
          >
            <strong>{formatNumber(item.count)}</strong>
            <small>{item.title}</small>
          </div>
        ))}
      </div>
      <div className="flex gap-[10px] items-center justify-between flex-wrap mb-[15px] max-[768px]:items-stretch">
        <div
          className="flex gap-1 p-1 [background:var(--surface-soft)] rounded-[9px] flex-wrap [&_button]:border-0 [&_button]:[background:transparent] [&_button]:py-[7px] [&_button]:px-3 [&_button]:[font:inherit] [&_button]:text-[11px] [&_button]:rounded-[7px] [&_button]:text-muted [&_button]:cursor-pointer [&_button[aria-pressed=true]]:bg-surface [&_button[aria-pressed=true]]:text-link [&_button[aria-pressed=true]]:[box-shadow:0_2px_5px_#123b6307] max-[768px]:justify-center max-[768px]:[&_button]:text-[10px] max-[768px]:[&_button]:px-[10px]"
          aria-label="فیلتر درخواست‌ها"
        >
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
        <label className="relative flex-1 max-w-[300px] [&_input]:w-full [&_input]:min-h-[41px] [&_input]:pt-[9px] [&_input]:pr-9 [&_input]:pb-[9px] [&_input]:pl-3 [&_input]:[font:inherit] [&_input]:text-[11px] [&_input]:[border:1px_solid_var(--border)] [&_input]:bg-surface [&_input]:rounded-[9px] [&_input]:text-[color:var(--text)] [&_svg]:absolute [&_svg]:[right:12px] [&_svg]:[top:12px] [&_svg]:text-muted max-[768px]:max-w-[none]">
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
          <details
            key={ticket.id}
            id={`ticket-${ticket.id}`}
            className="ui-workspace-ticketDetails bg-surface [border:1px_solid_var(--border)] rounded-[12px] overflow-hidden [&_+_.ui-workspace-ticketDetails]:mt-[10px] [&_summary]:flex [&_summary]:gap-[10px] [&_summary]:items-center [&_summary]:p-[18px] [&_summary]:cursor-pointer [&_summary]:list-none [&_summary::-webkit-details-marker]:hidden [&_summary_.ui-workspace-ticketRowContent_strong]:text-[12px] [&_select]:[font:inherit] [&_select]:text-[11px] [&_select]:p-[7px] [&_select]:[border:1px_solid_var(--border)] [&_select]:rounded-[7px] [&_select]:bg-surface [&_select]:ms-2 max-[768px]:[&_summary]:py-[15px] max-[768px]:[&_summary]:px-3 max-[768px]:[&_summary]:gap-2 max-[768px]:[&_summary_.ui-workspace-ticketRowContent_strong]:text-[11px]"
          >
            <summary>
              <span
                className="w-[6px] h-[6px] rounded-[50%] [background:#c6a05a] shrink-0 [&[data-urgent=true]]:[background:#d96065] [&[data-urgent=true]]:[box-shadow:0_0_0_3px_#faebec]"
                data-urgent={ticket.urgent}
              />
              <div className="min-w-0 flex-1 [&_strong]:text-[11px] [&_strong]:[font-weight:550] [&_strong]:block [&_strong]:leading-[1.9] [&_small]:block [&_small]:text-muted [&_small]:text-[9px] [&_small]:mt-1">
                <strong>{ticket.title}</strong>
                <small>
                  واحد {formatNumber(ticket.unit)} · {ticket.category} · {ticket.date}
                </small>
              </div>
              <TicketStatus ticket={ticket} />
              <ChevronLeft size={16} aria-hidden="true" />
            </summary>
            <div className="[margin:0_17px_17px] [background:var(--surface-soft)] [border:1px_solid_var(--line)] rounded-[10px] p-4 text-[12px] leading-[2.1] text-muted [&_p_+_p]:mt-[7px] [&_ul]:ps-[18px] [&_ul]:my-[3px] [&_ul]:mx-0 [&_.ui-workspace-row]:[border-color:#e6ecf3] max-[768px]:mx-[13px] max-[768px]:p-[13px] max-[768px]:text-[11px]">
              <p>{ticket.description}</p>
              <div className="ui-workspace-row flex justify-between items-center gap-3 py-[15px] px-0 [border-bottom:1px_solid_var(--line)] [&:last-child]:[border-bottom:0] [&_strong]:text-[12px] [&_strong]:font-semibold [&_p]:block [&_p]:text-[10px] [&_p]:text-[color:var(--secondary)] [&_p]:mt-[3px] [&_small]:block [&_small]:text-[10px] [&_small]:text-[color:var(--secondary)] [&_small]:mt-[3px]">
                <small>ثبت توسط: {ticket.author}</small>
                <Pill tone="muted">شماره {formatNumber(Number(ticket.id))}</Pill>
              </div>
              {manager && (
                <label>
                  وضعیت نمایشی
                  <select
                    aria-label={`\u0648\u0636\u0639\u06CC\u062A \u062F\u0631\u062E\u0648\u0627\u0633\u062A ${ticket.id}`}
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
        {!filtered.length && (
          <p className="text-center text-[color:var(--secondary)] py-[30px] px-[18px] text-[12px]">
            درخواستی با این مشخصات پیدا نشد.
          </p>
        )}
      </section>
      {newTicket && <NewTicket role={role} onClose={() => setNewTicket(false)} />}
    </>
  );
}
