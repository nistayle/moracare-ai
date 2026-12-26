import type { Ticket } from "@/types/ticket";
import { demoCustomer } from "./customers";
import { demoTechnician } from "./technicians";

export const demoTicket: Ticket = {
  id: "MR-20261226-1208",
  customerId: demoCustomer.id,
  customerReference: demoCustomer.customerId,
  serviceType: "MyRepublic Fiber",
  issueCategory: "Koneksi Internet",
  description: "Internet tidak dapat terhubung sejak pagi.",
  priority: "Tinggi",
  status: "Technician On Progress",
  incidentId: "INC-SMG-001",
  reportTime: "26 Des 2026, 08:42",
  lastUpdate: "26 Des 2026, 10:18",
  createdAt: "26 Des 2026, 08:42",
  updatedAt: "26 Des 2026, 10:18",
  technician: demoTechnician,
  timeline: [
    {
      id: "timeline-1",
      status: "Report Received",
      description: "Laporan gangguan diterima.",
      timestamp: "26 Des, 08:42",
    },
    {
      id: "timeline-2",
      status: "Diagnosis in Progress",
      description: "Diagnosa awal sedang dilakukan.",
      timestamp: "26 Des, 08:45",
    },
    {
      id: "timeline-3",
      status: "Incident Verification",
      description: "Pencocokan dengan insiden area dilakukan.",
      timestamp: "26 Des, 08:47",
    },
    {
      id: "timeline-4",
      status: "Ticket Escalated",
      description: "Laporan diteruskan ke tim teknis.",
      timestamp: "26 Des, 09:05",
    },
    {
      id: "timeline-5",
      status: "Technician Scheduled",
      description: "Kunjungan teknisi telah dijadwalkan.",
      timestamp: "26 Des, 09:20",
    },
    {
      id: "timeline-6",
      status: "Technician On Progress",
      description: "Teknisi sedang melakukan pemeriksaan.",
      timestamp: "26 Des, 10:18",
    },
  ],
};
