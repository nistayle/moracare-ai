import type { TicketStatus } from "@/types/ticket";

export const ticketStatusLabels: Record<TicketStatus, string> = {
  "Report Received": "Laporan diterima",
  "Diagnosis in Progress": "Diagnosa berlangsung",
  "Incident Verification": "Verifikasi insiden",
  "Ticket Escalated": "Laporan diteruskan",
  "Technician Scheduled": "Teknisi dijadwalkan",
  "Technician On Progress": "Teknisi menangani",
  "Resolution Pending Confirmation": "Menunggu konfirmasi",
  Resolved: "Selesai",
};
