import type { Customer } from "@/types/customer";
import type { Notification } from "@/types/notification";
import type { Ticket } from "@/types/ticket";

export const demoCustomer: Customer = {
  id: "customer-demo-01",
  name: "Rani Prasetyo",
  customerId: "MR-204891",
  address: "Jl. Cendrawasih No. 18, Bekasi",
  packageName: "MyRepublic Gamer 200 Mbps",
  serviceStatus: "Gangguan",
};

export const demoTicket: Ticket = {
  id: "MR-2026-1208",
  customerId: demoCustomer.id,
  issueCategory: "Koneksi Internet",
  description: "Internet tidak dapat terhubung sejak pagi.",
  priority: "Tinggi",
  status: "In Progress",
  createdAt: "25 Des 2026, 08:42",
  updatedAt: "25 Des 2026, 10:18",
  technician: {
    name: "Dimas Saputra",
    phone: "0812-xxxx-7890",
    specialty: "Teknisi Jaringan",
  },
  timeline: [
    {
      id: "timeline-1",
      status: "Report Received",
      description: "Laporan gangguan diterima.",
      timestamp: "25 Des, 08:42",
    },
    {
      id: "timeline-2",
      status: "Diagnosing",
      description: "Diagnosa awal sedang dilakukan.",
      timestamp: "25 Des, 08:45",
    },
    {
      id: "timeline-3",
      status: "Ticket Created",
      description: "Tiket laporan berhasil dibuat.",
      timestamp: "25 Des, 08:47",
    },
    {
      id: "timeline-4",
      status: "In Progress",
      description: "Tim teknis sedang meninjau kondisi jaringan.",
      timestamp: "25 Des, 10:18",
    },
  ],
};

export const demoNotifications: Notification[] = [
  {
    id: "notification-1",
    title: "Laporan gangguan diterima",
    description: "Kami telah mencatat kendala koneksi internet Anda.",
    category: "Laporan",
    timestamp: "25 Des, 08:42",
    read: false,
    ticketId: demoTicket.id,
  },
  {
    id: "notification-2",
    title: "Pemeriksaan awal selesai",
    description: "Hasil diagnosa menunjukkan perlu pemeriksaan lanjutan.",
    category: "Diagnosa",
    timestamp: "25 Des, 08:45",
    read: false,
    ticketId: demoTicket.id,
  },
  {
    id: "notification-3",
    title: "Tim teknis sedang meninjau",
    description: "Tim terkait sedang memeriksa kondisi layanan pada area Anda.",
    category: "Teknis",
    timestamp: "25 Des, 10:18",
    read: true,
    ticketId: demoTicket.id,
  },
];
