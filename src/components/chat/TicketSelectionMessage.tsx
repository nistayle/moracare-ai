import { TicketCheck } from "lucide-react";
import type { Ticket } from "@/types/ticket";

interface TicketSelectionMessageProps {
  ticket: Ticket;
  onSelect: (ticketId: string) => void;
}

export function TicketSelectionMessage({
  ticket,
  onSelect,
}: TicketSelectionMessageProps) {
  return (
    <div className="max-w-[88%] rounded-2xl rounded-bl-md bg-white p-4 text-sm shadow-sm sm:max-w-[75%]">
      <div className="flex items-center gap-2 text-slate-900">
        <TicketCheck size={18} className="text-emerald-700" />
        <p className="font-bold">Pilih tiket untuk dilacak</p>
      </div>
      <p className="mt-2 text-xs leading-5 text-slate-500">
        Tersedia satu tiket demo dalam perjalanan layanan Anda.
      </p>
      <button
        type="button"
        onClick={() => onSelect(ticket.id)}
        className="mt-3 w-full rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-left transition hover:border-emerald-300"
      >
        <span className="block text-sm font-bold text-slate-900">
          {ticket.id}
        </span>
        <span className="mt-1 block text-xs text-slate-500">
          {ticket.issueCategory}
        </span>
      </button>
    </div>
  );
}
