export type TicketStatus =
  | "Report Received"
  | "Diagnosis in Progress"
  | "Incident Verification"
  | "Ticket Escalated"
  | "Technician Scheduled"
  | "Technician On Progress"
  | "Resolution Pending Confirmation"
  | "Resolved";

export interface TicketTimeline {
  id: string;
  status: TicketStatus;
  description: string;
  timestamp: string;
}

export interface Ticket {
  id: string;
  customerId: string;
  customerReference: string;
  serviceType: "MyRepublic Fiber" | "MyRepublic Air";
  issueCategory: string;
  description: string;
  priority: "Normal" | "Tinggi";
  status: TicketStatus;
  incidentId?: string;
  reportTime: string;
  lastUpdate: string;
  createdAt: string;
  updatedAt: string;
  timeline: TicketTimeline[];
  technician?: Technician;
  customerConfirmation?: "pending" | "confirmed" | "rejected";
  confirmationTimestamp?: string;
  feedback?: string;
}
import type { Technician } from "@/types/technician";

