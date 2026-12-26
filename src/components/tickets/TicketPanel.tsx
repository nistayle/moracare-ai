import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  RotateCcw,
  TicketCheck,
  UserRound,
} from "lucide-react";
import { demoCustomer } from "@/lib/mock-data";
import { ticketStatusLabels } from "@/lib/ticket-status";
import type { Ticket } from "@/types/ticket";

interface TicketPanelProps {
  ticket: Ticket | null;
  onAssignTechnician: () => void;
  onStartTechnicianProgress: () => void;
  onAdvanceTicket: () => void;
  onRestoreService: () => void;
  onConfirmResolution: () => void;
  onReportUnresolved: () => void;
  onReset: () => void;
}

export function TicketPanel({
  ticket,
  onAssignTechnician,
  onStartTechnicianProgress,
  onAdvanceTicket,
  onRestoreService,
  onConfirmResolution,
  onReportUnresolved,
  onReset,
}: TicketPanelProps) {
  if (!ticket) {
    return (
      <div className="flex h-full flex-col items-center justify-center bg-white px-6 text-center">
        <TicketCheck size={28} className="text-slate-300" />
        <p className="mt-3 text-sm font-semibold text-slate-700">
          Belum ada tiket aktif
        </p>
        <p className="mt-1 text-xs leading-5 text-slate-500">
          Selesaikan diagnosa untuk membuat tiket layanan.
        </p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto bg-white px-5 py-6">
      <div className="mb-5 flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-700">
            Laporan aktif
          </p>
          <h2 className="mt-1 text-xl font-bold text-slate-900">
            Perjalanan Layanan
          </h2>
        </div>
        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
          {ticket.priority}
        </span>
      </div>

      <div className="mb-5 flex items-center gap-3 rounded-2xl bg-emerald-50 p-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#16A34A] text-white">
          <UserRound size={18} />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-slate-900">
            {demoCustomer.name}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {demoCustomer.customerId} • {demoCustomer.packageName}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <TicketCheck size={20} />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">{ticket.id}</p>
            <p className="text-xs text-slate-500">{ticket.issueCategory}</p>
          </div>
        </div>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          {ticket.description}
        </p>
        <div className="mt-4 grid gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <Clock3 size={14} />
            Dilaporkan {ticket.reportTime}
          </div>
          <div className="flex items-center gap-2">
            <Clock3 size={14} />
            Pembaruan terakhir {ticket.lastUpdate}
          </div>
          <div className="flex items-center gap-2">
            <CalendarDays size={14} />
            {ticket.serviceType} • Ref {ticket.customerReference}
          </div>
          {ticket.incidentId && (
            <div className="flex items-center gap-2">
              <TicketCheck size={14} />
              Insiden simulasi {ticket.incidentId}
            </div>
          )}
        </div>
      </div>

      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Status terkini</h3>
          <span className="text-xs font-semibold text-emerald-700">
            {ticketStatusLabels[ticket.status]}
          </span>
        </div>
        <div className="space-y-0">
          {ticket.timeline.map((item, index) => (
            <div key={item.id} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div
                  className={`mt-1 h-3 w-3 rounded-full border-2 ${
                    index === ticket.timeline.length - 1
                      ? "border-emerald-500 bg-emerald-500"
                      : "border-emerald-500 bg-white"
                  }`}
                />
                {index < ticket.timeline.length - 1 && (
                  <div className="h-12 w-px bg-emerald-200" />
                )}
              </div>
              <div className="pb-5">
                <p className="text-sm font-semibold text-slate-800">
                  {item.description}
                </p>
                <p className="mt-1 text-xs text-slate-500">{item.timestamp}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {ticket.technician && (
        <div className="mt-2 rounded-2xl bg-slate-50 p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <UserRound size={16} className="text-emerald-700" />
            Tim teknis
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-800">
            {ticket.technician.name}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {ticket.technician.specialty}
          </p>
          <div className="mt-3 rounded-xl bg-white p-3">
            <p className="text-xs font-semibold text-slate-700">
              {ticket.technician.visitStatus}
            </p>
            {ticket.technician.appointmentDate &&
              ticket.technician.appointmentTime && (
                <p className="mt-1 text-xs text-slate-500">
                  {ticket.technician.appointmentDate} •{" "}
                  {ticket.technician.appointmentTime}
                </p>
              )}
            {ticket.technician.lastStatusUpdate && (
              <p className="mt-2 text-xs leading-5 text-slate-500">
                {ticket.technician.lastStatusUpdate}
              </p>
            )}
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
            <MapPin size={14} />
            Area layanan Bekasi
          </div>
        </div>
      )}

      <div className="mt-5 rounded-2xl border border-slate-200 p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
          Simulasi layanan
        </p>
        <div className="mt-3 flex flex-col gap-2">
          {(ticket.status === "Report Received" ||
            ticket.status === "Diagnosis in Progress" ||
            ticket.status === "Incident Verification") && (
            <button
              type="button"
              onClick={onAdvanceTicket}
              className="rounded-xl bg-[#16A34A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#15803D]"
            >
              Lanjutkan tahap demo
            </button>
          )}
          {ticket.status === "Ticket Escalated" && (
            <button
              type="button"
              onClick={onAssignTechnician}
              className="rounded-xl bg-[#16A34A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#15803D]"
            >
              Tugaskan teknisi
            </button>
          )}
          {ticket.status === "Technician Scheduled" && (
            <button
              type="button"
              onClick={onStartTechnicianProgress}
              className="rounded-xl bg-[#16A34A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#15803D]"
            >
              Mulai progres teknisi
            </button>
          )}
          {ticket.status === "Technician On Progress" && (
            <button
              type="button"
              onClick={onRestoreService}
              className="rounded-xl bg-[#16A34A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#15803D]"
            >
              Simulasikan pemulihan
            </button>
          )}
          {ticket.status === "Resolution Pending Confirmation" && (
            <>
              <button
                type="button"
                onClick={onConfirmResolution}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#15803D]"
              >
                <CheckCircle2 size={16} />
                Ya, sudah normal
              </button>
              <button
                type="button"
                onClick={onReportUnresolved}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Belum, masih bermasalah
              </button>
            </>
          )}
          {ticket.status === "Resolved" && (
            <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              Tiket diselesaikan setelah konfirmasi pelanggan.
              {ticket.confirmationTimestamp && (
                <p className="mt-1 text-xs text-emerald-700">
                  Dikonfirmasi {ticket.confirmationTimestamp}
                </p>
              )}
            </div>
          )}
          <button
            type="button"
            onClick={onReset}
            className="flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50"
          >
            <RotateCcw size={13} />
            Reset demo
          </button>
        </div>
      </div>
    </div>
  );
}
