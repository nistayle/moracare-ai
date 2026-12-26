import type { Notification } from "@/types/notification";
import type { Ticket, TicketStatus } from "@/types/ticket";

export interface NotificationService {
  createForTransition(
    ticket: Ticket,
    previousStatus: TicketStatus,
    nextStatus: TicketStatus,
  ): Notification;
}
