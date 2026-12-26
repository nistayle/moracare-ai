"use client";

import { Menu, MessageCircle, Wifi } from "lucide-react";
import { useEffect, useState } from "react";

type PanelName = "ticket" | "profile" | "notifications";

interface AppHeaderProps {
  onOpenPanel: (panel: PanelName) => void;
}

export function AppHeader({ onOpenPanel }: AppHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  const openPanel = (panel: PanelName) => {
    setMenuOpen(false);
    onOpenPanel(panel);
  };

  return (
    <header className="relative z-40 flex h-[72px] shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16A34A] text-white shadow-sm">
          <MessageCircle size={21} strokeWidth={2.4} />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <p className="text-[15px] font-bold tracking-tight text-slate-900">
              MoraCare AI
            </p>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
              Simulasi AI
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            MyRepublic • Layanan pelanggan
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 sm:flex">
          <Wifi size={13} />
          Mode demo
        </div>
        <button
          type="button"
          aria-label="Buka menu"
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          onClick={() => setMenuOpen((current) => !current)}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100"
        >
          <Menu size={20} />
        </button>
      </div>

      {menuOpen && (
        <div
          role="menu"
          className="absolute right-4 top-[62px] w-52 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl sm:right-6"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => openPanel("ticket")}
            className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Lacak tiket
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => openPanel("profile")}
            className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Profil pelanggan
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => openPanel("notifications")}
            className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Notifikasi layanan
          </button>
        </div>
      )}
    </header>
  );
}
