import type { Ticket, TicketStatus } from "@/types/ticket";

export interface CreateTicketInput {
  customerId: string;
  serviceType: "MyRepublic Fiber" | "MyRepublic Air";
  issueCategory: string;
  description: string;
  incidentId?: string;
}

export interface TicketService {
  create(input: CreateTicketInput): Ticket;
  getByCustomer(customerId: string): Ticket[];
  getById(ticketId: string): Ticket | null;
  transition(ticketId: string, status: TicketStatus): Ticket;
  confirmResolution(ticketId: string, confirmed: boolean): Ticket;
}
