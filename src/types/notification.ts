export interface Notification {
  id: string;
  title: string;
  description: string;
  category: "Laporan" | "Diagnosa" | "Teknis" | "Pemulihan";
  timestamp: string;
  read: boolean;
  ticketId?: string;
}
