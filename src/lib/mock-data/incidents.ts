import type { Incident } from "../../types/incident";

export const demoIncidents: Incident[] = [
  {
    id: "INC-SMG-001",
    area: "Semarang Demo Area",
    serviceType: "MyRepublic Fiber",
    issueCategory: "Koneksi Internet",
    status: "Verified",
    affectedReports: 12,
    lastUpdate: "26 Des 2026, 10:20",
    summary:
      "Gangguan koneksi di area layanan telah diverifikasi oleh data simulasi.",
    simulated: true,
  },
  {
    id: "INC-SMG-002",
    area: "Semarang Demo Area",
    serviceType: "MyRepublic Fiber",
    issueCategory: "Internet Lambat",
    status: "Under Investigation",
    affectedReports: 4,
    lastUpdate: "26 Des 2026, 09:40",
    summary:
      "Beberapa laporan internet lambat masih dalam pemeriksaan simulasi.",
    simulated: true,
  },
];
