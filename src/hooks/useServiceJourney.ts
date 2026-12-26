"use client";

import { useEffect, useState } from "react";
import {
  addFeedback,
  assignTechnician,
  confirmResolution,
  createTicket,
  markServiceRestored,
  reportUnresolved,
} from "@/lib/ticket-engine";
import { demoCustomer, demoNotifications, demoTicket } from "@/lib/mock-data";
import type { Notification } from "@/types/notification";
import type { Ticket, Technician } from "@/types/ticket";

const TICKET_STORAGE_KEY = "moracare-active-ticket";
const NOTIFICATION_STORAGE_KEY = "moracare-notifications";

function isTicket(value: unknown): value is Ticket {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<Ticket>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.customerId === "string" &&
    typeof candidate.status === "string" &&
    Array.isArray(candidate.timeline)
  );
}

function isNotification(value: unknown): value is Notification {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<Notification>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.title === "string" &&
    typeof candidate.description === "string" &&
    typeof candidate.timestamp === "string" &&
    typeof candidate.read === "boolean"
  );
}

function notification(
  title: string,
  description: string,
  category: Notification["category"],
  ticketId: string,
): Notification {
  return {
    id: `notification-${Date.now()}-${Math.random()}`,
    title,
    description,
    category,
    timestamp: new Date().toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }),
    read: false,
    ticketId,
  };
}

export function useServiceJourney() {
  const [ticket, setTicket] = useState<Ticket | null>(demoTicket);
  const [notifications, setNotifications] =
    useState<Notification[]>(demoNotifications);
  const [hydrated, setHydrated] = useState(false);
  const [resetVersion, setResetVersion] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const savedTicket = window.localStorage.getItem(TICKET_STORAGE_KEY);
        const savedNotifications = window.localStorage.getItem(
          NOTIFICATION_STORAGE_KEY,
        );

        if (savedTicket) {
          const parsedTicket: unknown = JSON.parse(savedTicket);
          if (!isTicket(parsedTicket)) {
            throw new Error("Format tiket tidak valid");
          }
          setTicket(parsedTicket);
        }
        if (savedNotifications) {
          const parsedNotifications: unknown =
            JSON.parse(savedNotifications);
          if (
            !Array.isArray(parsedNotifications) ||
            !parsedNotifications.every(isNotification)
          ) {
            throw new Error("Format notifikasi tidak valid");
          }
          setNotifications(parsedNotifications);
        }
      } catch (error) {
        console.warn(
          "MoraCare menyimpan data perjalanan yang tidak valid. Data demo digunakan kembali.",
          error,
        );
        window.localStorage.removeItem(TICKET_STORAGE_KEY);
        window.localStorage.removeItem(NOTIFICATION_STORAGE_KEY);
      } finally {
        setHydrated(true);
      }
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        TICKET_STORAGE_KEY,
        JSON.stringify(ticket),
      );
      window.localStorage.setItem(
        NOTIFICATION_STORAGE_KEY,
        JSON.stringify(notifications),
      );
    } catch (error) {
      console.warn(
        "Perjalanan layanan tidak dapat disimpan di browser.",
        error,
      );
    }
  }, [hydrated, notifications, ticket]);

  const addNotification = (item: Notification) => {
    setNotifications((current) => [item, ...current]);
  };

  const createNewTicket = (
    issueCategory: string,
    description: string,
  ) => {
    const nextTicket = createTicket({
      customerId: demoCustomer.id,
      issueCategory,
      description,
      priority: "Tinggi",
    });
    setTicket(nextTicket);
    addNotification(
      notification(
        "Tiket laporan dibuat",
        `Tiket ${nextTicket.id} telah dibuat dan siap ditinjau tim teknis.`,
        "Laporan",
        nextTicket.id,
      ),
    );
  };

  const assign = () => {
    if (!ticket) return;
    const technician: Technician = {
      name: "Dimas Saputra",
      phone: "0812-xxxx-7890",
      specialty: "Teknisi Jaringan",
    };
    const nextTicket = assignTechnician(ticket, technician);
    if (nextTicket === ticket) return;
    setTicket(nextTicket);
    addNotification(
      notification(
        "Teknisi ditugaskan",
        `${technician.name} ditugaskan untuk memeriksa layanan Anda.`,
        "Teknis",
        nextTicket.id,
      ),
    );
  };

  const restore = () => {
    if (!ticket) return;
    const nextTicket = markServiceRestored(ticket);
    if (nextTicket === ticket) return;
    setTicket(nextTicket);
    addNotification(
      notification(
        "Layanan dipulihkan",
        "Kami menerima pembaruan pemulihan. Mohon konfirmasi kondisi koneksi.",
        "Pemulihan",
        nextTicket.id,
      ),
    );
  };

  const confirm = () => {
    if (!ticket) return;
    const nextTicket = confirmResolution(ticket);
    if (nextTicket === ticket) return;
    setTicket(nextTicket);
    addNotification(
      notification(
        "Laporan diselesaikan",
        "Koneksi telah dikonfirmasi normal oleh pelanggan.",
        "Pemulihan",
        nextTicket.id,
      ),
    );
  };

  const unresolved = () => {
    if (!ticket) return;
    const nextTicket = reportUnresolved(ticket);
    if (nextTicket === ticket) return;
    setTicket(nextTicket);
    addNotification(
      notification(
        "Pemeriksaan dilanjutkan",
        "Masalah belum selesai dan tiket dikembalikan ke tahap penanganan.",
        "Teknis",
        nextTicket.id,
      ),
    );
  };

  const feedback = (value: string) => {
    if (!ticket) return;
    const nextTicket = addFeedback(ticket, value);
    if (nextTicket === ticket) return;
    setTicket(nextTicket);
    addNotification(
      notification(
        "Feedback diterima",
        `Terima kasih atas penilaian: ${value}.`,
        "Pemulihan",
        nextTicket.id,
      ),
    );
  };

  const reset = () => {
    setTicket(demoTicket);
    setNotifications(demoNotifications);
    setResetVersion((current) => current + 1);
  };

  return {
    ticket,
    notifications,
    isHydrated: hydrated,
    resetVersion,
    createNewTicket,
    assign,
    restore,
    confirm,
    unresolved,
    feedback,
    reset,
  };
}
