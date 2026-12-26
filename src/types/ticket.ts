export type TicketStatus =
  | "Report Received"
  | "Diagnosing"
  | "Ticket Created"
  | "In Progress"
  | "Technician Assigned"
  | "Service Restored"
  | "Customer Confirmation"
  | "Resolved";

export interface TicketTimeline {
  id: string;
  status: TicketStatus;
  description: string;
  timestamp: string;
}

export interface Technician {
  name: string;
  phone: string;
  specialty: string;
}

export interface Ticket {
  id: string;
  customerId: string;
  issueCategory: string;
  description: string;
  priority: "Normal" | "Tinggi";
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
  timeline: TicketTimeline[];
  technician?: Technician;
  customerConfirmation?: "pending" | "confirmed" | "rejected";
  feedback?: string;
}
