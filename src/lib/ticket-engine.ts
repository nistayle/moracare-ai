import type {
  Ticket,
  TicketStatus,
  TicketTimeline,
  Technician,
} from "@/types/ticket";

export interface CreateTicketInput {
  customerId: string;
  issueCategory: string;
  description: string;
  priority?: "Normal" | "Tinggi";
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

export function createTicket(
  input: CreateTicketInput,
  now = new Date(),
  randomValue = Math.random(),
): Ticket {
  const createdAt = timestamp(now);
  return {
    id: generateTicketId(now, randomValue),
    customerId: input.customerId,
    issueCategory: input.issueCategory,
    description: input.description,
    priority: input.priority ?? "Normal",
    status: "Ticket Created",
    createdAt,
    updatedAt: createdAt,
    timeline: [
      timelineEntry(
        "Report Received",
        "Laporan gangguan diterima.",
        now,
      ),
      timelineEntry(
        "Ticket Created",
        "Tiket laporan berhasil dibuat.",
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
    ticket.status !== "Ticket Created" &&
    ticket.status !== "In Progress"
  ) {
    return ticket;
  }

  const updatedAt = timestamp(now);
  return {
    ...ticket,
    status: "Technician Assigned",
    updatedAt,
    technician,
    timeline: [
      ...ticket.timeline,
      timelineEntry(
        "Technician Assigned",
        `${technician.name} ditugaskan untuk memeriksa layanan.`,
        now,
      ),
    ],
  };
}

export function markServiceRestored(
  ticket: Ticket,
  now = new Date(),
): Ticket {
  if (
    ticket.status !== "In Progress" &&
    ticket.status !== "Technician Assigned"
  ) {
    return ticket;
  }

  const updatedAt = timestamp(now);
  return {
    ...ticket,
    status: "Service Restored",
    updatedAt,
    customerConfirmation: "pending",
    timeline: [
      ...ticket.timeline,
      timelineEntry(
        "Service Restored",
        "Pembaruan pemulihan layanan diterima.",
        now,
      ),
      timelineEntry(
        "Customer Confirmation",
        "Menunggu konfirmasi pelanggan.",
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
    ticket.status !== "Service Restored" ||
    ticket.customerConfirmation !== "pending"
  ) {
    return ticket;
  }

  const updatedAt = timestamp(now);
  return {
    ...ticket,
    status: "Resolved",
    updatedAt,
    customerConfirmation: "confirmed",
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
  if (ticket.status !== "Service Restored") {
    return ticket;
  }

  const updatedAt = timestamp(now);
  return {
    ...ticket,
    status: "In Progress",
    updatedAt,
    customerConfirmation: "rejected",
    timeline: [
      ...ticket.timeline,
      timelineEntry(
        "In Progress",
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
