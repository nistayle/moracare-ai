import { CalendarDays, Clock3, UserRound } from "lucide-react";
import type { Ticket } from "@/types/ticket";

interface TechnicianCardMessageProps {
  ticket: Ticket;
}

export function TechnicianCardMessage({
  ticket,
}: TechnicianCardMessageProps) {
  if (!ticket.technician) return null;

  return (
    <div className="max-w-[92%] rounded-2xl rounded-bl-md bg-white p-4 text-sm shadow-sm sm:max-w-[78%]">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
          <UserRound size={19} />
        </div>
        <div>
          <p className="font-bold text-slate-900">
            {ticket.technician.name}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            ID {ticket.technician.id} • {ticket.technician.specialty}
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-2 text-xs text-slate-500">
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-700">
          Data teknisi simulasi
        </p>
        {ticket.technician.appointmentDate &&
          ticket.technician.appointmentTime && (
            <div className="flex items-center gap-2">
              <CalendarDays size={13} />
              {ticket.technician.appointmentDate} •{" "}
              {ticket.technician.appointmentTime}
            </div>
          )}
        <div className="flex items-center gap-2">
          <Clock3 size={13} />
          Status kunjungan: {ticket.technician.visitStatus}
        </div>
        {ticket.technician.lastStatusUpdate && (
          <p className="rounded-xl bg-slate-50 px-3 py-2 leading-5 text-slate-500">
            {ticket.technician.lastStatusUpdate}
          </p>
        )}
      </div>
    </div>
  );
}
