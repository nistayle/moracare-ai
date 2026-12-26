import type { Notification } from "@/types/notification";
import { demoTicket } from "./tickets";

export const demoNotifications: Notification[] = [
  {
    id: "notification-1",
    title: "Laporan gangguan diterima",
    description: "Kami telah mencatat kendala koneksi internet Anda.",
    category: "Laporan",
    timestamp: "26 Des, 08:42",
    read: false,
    ticketId: demoTicket.id,
  },
  {
    id: "notification-2",
    title: "Insiden area terverifikasi",
    description: "Laporan Anda cocok dengan insiden simulasi di area Semarang.",
    category: "Diagnosa",
    timestamp: "26 Des, 08:47",
    read: false,
    ticketId: demoTicket.id,
  },
  {
    id: "notification-3",
    title: "Teknisi sedang menuju lokasi",
    description: "Pembaruan kunjungan teknisi tersedia pada perjalanan layanan.",
    category: "Teknis",
    timestamp: "26 Des, 10:18",
    read: true,
    ticketId: demoTicket.id,
  },
];
