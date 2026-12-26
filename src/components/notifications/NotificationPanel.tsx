import { Bell, CheckCircle2 } from "lucide-react";
import type { Notification } from "@/types/notification";

interface NotificationPanelProps {
  notifications: Notification[];
}

export function NotificationPanel({
  notifications,
}: NotificationPanelProps) {
  return (
    <div className="h-full overflow-y-auto bg-white px-5 py-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-700">
            Pembaruan
          </p>
          <h2 className="mt-1 text-xl font-bold text-slate-900">Notifikasi</h2>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
          <Bell size={19} />
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {notifications.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-200 px-5 py-8 text-center">
            <p className="text-sm font-semibold text-slate-700">
              Belum ada notifikasi
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Pembaruan layanan akan muncul di sini.
            </p>
          </div>
        )}
        {notifications.map((notification) => (
          <article
            key={notification.id}
            className={`rounded-2xl border p-4 ${
              notification.read
                ? "border-slate-200 bg-white"
                : "border-emerald-200 bg-emerald-50/60"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {notification.title}
                </p>
                <p className="mt-1.5 text-xs leading-5 text-slate-600">
                  {notification.description}
                </p>
              </div>
              {!notification.read && (
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
              )}
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
              <span>{notification.timestamp}</span>
              {notification.ticketId && (
                <span className="flex items-center gap-1">
                  <CheckCircle2 size={12} />
                  {notification.ticketId}
                </span>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
