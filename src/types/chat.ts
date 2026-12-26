export type MessageSender = "customer" | "assistant";
export type MessageType =
  | "text"
  | "ticket-selection"
  | "ticket-tracker"
  | "incident-card"
  | "technician-card";

export interface Message {
  id: string;
  conversationId: string;
  sender: MessageSender;
  content: string;
  timestamp: string;
  messageType: MessageType;
  ticketId?: string;
  incidentId?: string;
}
