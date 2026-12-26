import { CheckCircle2, Clock3, TicketCheck } from "lucide-react";
import { ticketStatusLabels } from "@/lib/ticket-status";
import type { Ticket } from "@/types/ticket";

interface TicketTrackingMessageProps {
  ticket: Ticket;
}

export function TicketTrackingMessage({
  ticket,
}: TicketTrackingMessageProps) {
  return (
    <div className="max-w-[92%] rounded-2xl rounded-bl-md bg-white p-4 text-sm shadow-sm sm:max-w-[78%]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <TicketCheck size={18} />
          </div>
          <div>
            <p className="font-bold text-slate-900">{ticket.id}</p>
            <p className="mt-0.5 text-xs text-slate-500">
              {ticket.serviceType}
            </p>
          </div>
        </div>
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
          {ticketStatusLabels[ticket.status]}
        </span>
      </div>

      <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
        <Clock3 size={13} />
        Pembaruan terakhir {ticket.lastUpdate}
      </div>

      <div className="mt-4 space-y-3">
        {ticket.timeline.slice(-4).map((item, index, timeline) => (
          <div key={item.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              <CheckCircle2
                size={15}
                className={
                  index === timeline.length - 1
                    ? "text-emerald-600"
                    : "text-slate-300"
                }
              />
              {index < timeline.length - 1 && (
                <div className="h-6 w-px bg-slate-200" />
              )}
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-800">
                {item.description}
              </p>
              <p className="mt-0.5 text-[10px] text-slate-400">
                {item.timestamp}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
