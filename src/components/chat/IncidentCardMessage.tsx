import { AlertTriangle, MapPin, Users } from "lucide-react";
import type { Incident } from "@/types/incident";

interface IncidentCardMessageProps {
  incident: Incident;
}

export function IncidentCardMessage({
  incident,
}: IncidentCardMessageProps) {
  return (
    <div className="max-w-[92%] rounded-2xl rounded-bl-md bg-white p-4 text-sm shadow-sm sm:max-w-[78%]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <AlertTriangle size={18} />
          </div>
          <div>
            <p className="font-bold text-slate-900">{incident.id}</p>
            <p className="mt-0.5 text-xs text-slate-500">
              Insiden simulasi terverifikasi
            </p>
          </div>
        </div>
        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-700">
          {incident.status}
        </span>
      </div>

      <p className="mt-3 text-xs leading-5 text-slate-600">
        {incident.summary}
      </p>

      <div className="mt-4 grid gap-2 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <MapPin size={13} />
          {incident.area}
        </div>
        <div className="flex items-center gap-2">
          <Users size={13} />
          {incident.affectedReports} laporan serupa dalam simulasi
        </div>
        <div className="text-[11px] text-slate-400">
          Pembaruan terakhir {incident.lastUpdate}
        </div>
      </div>
    </div>
  );
}
