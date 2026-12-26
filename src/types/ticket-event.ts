import type { TicketStatus } from "@/types/ticket";

export interface TicketEvent {
  id: string;
  ticketId: string;
  status: TicketStatus;
  description: string;
  timestamp: string;
  source: "customer" | "diagnosis" | "system" | "technician";
}
