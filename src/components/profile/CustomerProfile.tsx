import { MapPin, Package, ShieldCheck, UserRound } from "lucide-react";
import { demoCustomer } from "@/lib/mock-data";

export function CustomerProfile() {
  return (
    <div className="h-full overflow-y-auto bg-white px-5 py-6">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-700">
        Data layanan
      </p>
      <h2 className="mt-1 text-xl font-bold text-slate-900">
        Profil Pelanggan
      </h2>

      <div className="mt-6 flex items-center gap-4 rounded-2xl bg-emerald-50 p-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#16A34A] text-white">
          <UserRound size={22} />
        </div>
        <div>
          <p className="font-bold text-slate-900">{demoCustomer.name}</p>
          <p className="mt-1 text-xs text-slate-500">
            ID Pelanggan {demoCustomer.customerId}
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        <div className="rounded-2xl border border-slate-200 p-4">
          <div className="flex items-start gap-3">
            <MapPin size={18} className="mt-0.5 text-emerald-700" />
            <div>
              <p className="text-xs font-semibold text-slate-500">
                Alamat terdaftar
              </p>
              <p className="mt-1 text-sm leading-6 text-slate-800">
                {demoCustomer.address}
              </p>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 p-4">
          <div className="flex items-start gap-3">
            <Package size={18} className="mt-0.5 text-emerald-700" />
            <div>
              <p className="text-xs font-semibold text-slate-500">
                Paket internet
              </p>
              <p className="mt-1 text-sm font-medium text-slate-800">
                {demoCustomer.packageName}
              </p>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 p-4">
          <div className="flex items-start gap-3">
            <ShieldCheck size={18} className="mt-0.5 text-amber-600" />
            <div>
              <p className="text-xs font-semibold text-slate-500">
                Status layanan
              </p>
              <p className="mt-1 text-sm font-semibold text-amber-700">
                {demoCustomer.serviceStatus}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
