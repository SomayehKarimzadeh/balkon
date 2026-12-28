import { Pill } from "../shared/ui";
import type { DemoTicket } from "../demo/demo-data";
export function TicketStatus({ ticket }: { ticket: DemoTicket }) {
  return (
    <Pill
      tone={
        ticket.urgent && ticket.status !== "بسته شده"
          ? "red"
          : ticket.status === "بسته شده"
            ? "green"
            : ticket.status === "در حال انجام"
              ? "blue"
              : ticket.status === "باز"
                ? "muted"
                : "gold"
      }
    >
      {ticket.urgent && ticket.status !== "بسته شده" ? "اضطراری" : ticket.status}
    </Pill>
  );
}
