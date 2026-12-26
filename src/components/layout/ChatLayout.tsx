"use client";

import { Bell, MessageCircle, TicketCheck, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { NotificationPanel } from "@/components/notifications/NotificationPanel";
import { CustomerProfile } from "@/components/profile/CustomerProfile";
import { TicketPanel } from "@/components/tickets/TicketPanel";
import { useServiceJourney } from "@/hooks/useServiceJourney";

type PanelName = "ticket" | "profile" | "notifications";

export function ChatLayout() {
  const [activePanel, setActivePanel] = useState<PanelName>("ticket");
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const journey = useServiceJourney();

  useEffect(() => {
    if (!mobilePanelOpen) return;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobilePanelOpen(false);
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusableElements = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusableElements.length === 0) return;

      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobilePanelOpen]);

  const openPanel = (panel: PanelName) => {
    setActivePanel(panel);
    setMobilePanelOpen(true);
  };

  if (!journey.isHydrated) {
    return (
      <div
        ref={dialogRef}
        className="flex h-[100dvh] items-center justify-center bg-slate-50"
        role="status"
        aria-label="Memuat perjalanan layanan"
      >
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <span className="h-3 w-3 animate-pulse rounded-full bg-emerald-500" />
          <p className="text-sm font-medium text-slate-600">
            Menyiapkan perjalanan layanan...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-slate-100">
      <AppHeader onOpenPanel={openPanel} />

      <div className="flex min-h-0 flex-1">
        <main className="flex min-w-0 flex-1 flex-col">
          <ChatWindow
            key={journey.resetVersion}
            ticket={journey.ticket}
            onCreateTicket={journey.createNewTicket}
            onConfirmResolution={journey.confirm}
            onReportUnresolved={journey.unresolved}
            onSubmitFeedback={journey.feedback}
          />
        </main>

        <aside className="hidden w-[390px] shrink-0 border-l border-slate-200 lg:block">
          {activePanel === "ticket" ? (
            <TicketPanel
              ticket={journey.ticket}
              onAssignTechnician={journey.assign}
              onStartTechnicianProgress={journey.startProgress}
              onAdvanceTicket={journey.advance}
              onRestoreService={journey.restore}
              onConfirmResolution={journey.confirm}
              onReportUnresolved={journey.unresolved}
              onReset={journey.reset}
            />
          ) : activePanel === "profile" ? (
            <CustomerProfile />
          ) : (
            <NotificationPanel notifications={journey.notifications} />
          )}
        </aside>
      </div>

      {mobilePanelOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/30 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={`Panel ${activePanel}`}
        >
          <div className="absolute inset-x-0 bottom-0 top-[72px] rounded-t-3xl bg-white shadow-2xl">
            <div className="flex h-12 items-center justify-between border-b border-slate-100 px-5">
              <div className="h-1 w-10 rounded-full bg-slate-300" />
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setMobilePanelOpen(false)}
                className="rounded-lg px-3 py-1 text-xs font-semibold text-slate-500"
              >
                Tutup
              </button>
            </div>
            <div className="h-[calc(100%-48px)]">
              {activePanel === "ticket" ? (
                <TicketPanel
                  ticket={journey.ticket}
                  onAssignTechnician={journey.assign}
                  onStartTechnicianProgress={journey.startProgress}
                  onAdvanceTicket={journey.advance}
                  onRestoreService={journey.restore}
                  onConfirmResolution={journey.confirm}
                  onReportUnresolved={journey.unresolved}
                  onReset={journey.reset}
                />
              ) : activePanel === "profile" ? (
                <CustomerProfile />
              ) : (
                <NotificationPanel notifications={journey.notifications} />
              )}
            </div>
          </div>
        </div>
      )}

      <nav className="flex h-[64px] shrink-0 items-center justify-around border-t border-slate-200 bg-white px-2 lg:hidden">
        <button
          type="button"
          onClick={() => setMobilePanelOpen(false)}
          className="flex h-12 w-16 flex-col items-center justify-center gap-1 text-[10px] font-semibold text-emerald-700"
        >
          <MessageCircle size={19} />
          Percakapan
        </button>
        <button
          type="button"
          onClick={() => openPanel("ticket")}
          className="flex h-12 w-16 flex-col items-center justify-center gap-1 text-[10px] font-medium text-slate-500"
        >
          <TicketCheck size={19} />
          Tiket
        </button>
        <button
          type="button"
          onClick={() => openPanel("profile")}
          className="flex h-12 w-16 flex-col items-center justify-center gap-1 text-[10px] font-medium text-slate-500"
        >
          <UserRound size={19} />
          Profil
        </button>
        <button
          type="button"
          onClick={() => openPanel("notifications")}
          className="relative flex h-12 w-16 flex-col items-center justify-center gap-1 text-[10px] font-medium text-slate-500"
        >
          <Bell size={19} />
          Notifikasi
          <span className="absolute right-3 top-1 h-2 w-2 rounded-full bg-emerald-500" />
        </button>
      </nav>
    </div>
  );
}
