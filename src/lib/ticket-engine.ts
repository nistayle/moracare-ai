import type {
  Ticket,
  TicketStatus,
  TicketTimeline,
} from "@/types/ticket";
import type { Technician } from "@/types/technician";

export interface CreateTicketInput {
  customerId: string;
  customerReference: string;
  serviceType: "MyRepublic Fiber" | "MyRepublic Air";
  issueCategory: string;
  description: string;
  priority?: "Normal" | "Tinggi";
  incidentId?: string;
}

function timestamp(now: Date) {
  return now.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function generateTicketId(
  now = new Date(),
  randomValue = Math.random(),
) {
  const date = now.toISOString().slice(0, 10).replaceAll("-", "");
  const suffix = Math.floor(randomValue * 9000 + 1000);
  return `MR-${date}-${suffix}`;
}

function timelineEntry(
  status: TicketStatus,
  description: string,
  now: Date,
): TicketTimeline {
  return {
    id: `timeline-${now.getTime()}-${status}`,
    status,
    description,
    timestamp: timestamp(now),
  };
}

const allowedTransitions: Record<TicketStatus, TicketStatus[]> = {
  "Report Received": ["Diagnosis in Progress"],
  "Diagnosis in Progress": ["Incident Verification", "Ticket Escalated"],
  "Incident Verification": ["Ticket Escalated"],
  "Ticket Escalated": ["Technician Scheduled"],
  "Technician Scheduled": ["Technician On Progress"],
  "Technician On Progress": ["Resolution Pending Confirmation"],
  "Resolution Pending Confirmation": ["Technician On Progress"],
  Resolved: [],
};

export function transitionTicket(
  ticket: Ticket,
  nextStatus: TicketStatus,
  description: string,
  now = new Date(),
): Ticket {
  if (
    nextStatus === "Resolved" ||
    !allowedTransitions[ticket.status]?.includes(nextStatus)
  ) {
    return ticket;
  }

  const updatedAt = timestamp(now);
  return {
    ...ticket,
    status: nextStatus,
    updatedAt,
    lastUpdate: updatedAt,
    timeline: [
      ...ticket.timeline,
      timelineEntry(nextStatus, description, now),
    ],
  };
}

export function startDiagnosis(ticket: Ticket, now = new Date()) {
  return transitionTicket(
    ticket,
    "Diagnosis in Progress",
    "Diagnosa laporan mulai dilakukan.",
    now,
  );
}

export function verifyIncident(
  ticket: Ticket,
  incidentId: string,
  now = new Date(),
) {
  const transitioned = transitionTicket(
    ticket,
    "Incident Verification",
    `Pencocokan insiden area dilakukan (${incidentId}).`,
    now,
  );
  if (transitioned === ticket) return ticket;
  return {
    ...transitioned,
    incidentId,
  };
}

export function escalateTicket(ticket: Ticket, now = new Date()) {
  return transitionTicket(
    ticket,
    "Ticket Escalated",
    "Laporan diteruskan ke tim teknis.",
    now,
  );
}

export function createTicket(
  input: CreateTicketInput,
  now = new Date(),
  randomValue = Math.random(),
): Ticket {
  const createdAt = timestamp(now);
  return {
    id: generateTicketId(now, randomValue),
    customerId: input.customerId,
    customerReference: input.customerReference,
    serviceType: input.serviceType,
    issueCategory: input.issueCategory,
    description: input.description,
    priority: input.priority ?? "Normal",
    status: "Report Received",
    incidentId: input.incidentId,
    reportTime: createdAt,
    lastUpdate: createdAt,
    createdAt,
    updatedAt: createdAt,
    timeline: [
      timelineEntry(
        "Report Received",
        "Laporan gangguan diterima.",
        now,
      ),
    ],
  };
}

export function assignTechnician(
  ticket: Ticket,
  technician: Technician,
  now = new Date(),
): Ticket {
  if (
    ticket.status !== "Incident Verification" &&
    ticket.status !== "Ticket Escalated"
  ) {
    return ticket;
  }

  const updatedAt = timestamp(now);
  return {
    ...ticket,
    status: "Technician Scheduled",
    updatedAt,
    lastUpdate: updatedAt,
    technician,
    timeline: [
      ...ticket.timeline,
      timelineEntry(
        "Technician Scheduled",
        `${technician.name} dijadwalkan untuk memeriksa layanan.`,
        now,
      ),
    ],
  };
}

export function startTechnicianProgress(
  ticket: Ticket,
  now = new Date(),
): Ticket {
  return transitionTicket(
    ticket,
    "Technician On Progress",
    "Teknisi memulai pemeriksaan dan penanganan.",
    now,
  );
}

export function markServiceRestored(
  ticket: Ticket,
  now = new Date(),
): Ticket {
  if (
    ticket.status !== "Technician On Progress"
  ) {
    return ticket;
  }

  const updatedAt = timestamp(now);
  return {
    ...ticket,
    status: "Resolution Pending Confirmation",
    updatedAt,
    lastUpdate: updatedAt,
    customerConfirmation: "pending",
    timeline: [
      ...ticket.timeline,
      timelineEntry(
        "Resolution Pending Confirmation",
        "Pembaruan pemulihan layanan diterima.",
        now,
      ),
    ],
  };
}

export function confirmResolution(
  ticket: Ticket,
  now = new Date(),
): Ticket {
  if (
    ticket.status !== "Resolution Pending Confirmation" ||
    ticket.customerConfirmation !== "pending"
  ) {
    return ticket;
  }

  const updatedAt = timestamp(now);
  return {
    ...ticket,
    status: "Resolved",
    updatedAt,
    lastUpdate: updatedAt,
    customerConfirmation: "confirmed",
    confirmationTimestamp: updatedAt,
    timeline: [
      ...ticket.timeline,
      timelineEntry(
        "Resolved",
        "Pelanggan mengonfirmasi koneksi sudah kembali normal.",
        now,
      ),
    ],
  };
}

export function reportUnresolved(
  ticket: Ticket,
  now = new Date(),
): Ticket {
  if (ticket.status !== "Resolution Pending Confirmation") {
    return ticket;
  }

  const updatedAt = timestamp(now);
  return {
    ...ticket,
    status: "Technician On Progress",
    updatedAt,
    lastUpdate: updatedAt,
    customerConfirmation: "rejected",
    confirmationTimestamp: updatedAt,
    timeline: [
      ...ticket.timeline,
      timelineEntry(
        "Technician On Progress",
        "Pelanggan menyatakan masalah belum selesai; pemeriksaan dilanjutkan.",
        now,
      ),
    ],
  };
}

export function addFeedback(
  ticket: Ticket,
  feedback: string,
  now = new Date(),
): Ticket {
  if (ticket.status !== "Resolved") {
    return ticket;
  }

  const updatedAt = timestamp(now);
  return {
    ...ticket,
    feedback,
    updatedAt,
    lastUpdate: updatedAt,
    timeline: [
      ...ticket.timeline,
      timelineEntry(
        "Resolved",
        `Feedback pelanggan diterima: ${feedback}.`,
        now,
      ),
    ],
  };
}
