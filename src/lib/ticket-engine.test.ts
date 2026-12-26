import { describe, expect, it } from "vitest";
import {
  assignTechnician,
  confirmResolution,
  createTicket,
  generateTicketId,
  markServiceRestored,
  reportUnresolved,
} from "./ticket-engine";

const now = new Date("2026-12-25T12:00:00Z");

describe("ticket-engine", () => {
  it("creates a unique ticket ID and chronological timeline", () => {
    const first = createTicket(
      {
        customerId: "customer-1",
        issueCategory: "Koneksi Internet",
        description: "Internet mati",
      },
      now,
      0.1,
    );
    const second = createTicket(
      {
        customerId: "customer-1",
        issueCategory: "Koneksi Internet",
        description: "Internet mati",
      },
      now,
      0.9,
    );

    expect(first.id).not.toBe(second.id);
    expect(first.timeline.map((item) => item.status)).toEqual([
      "Report Received",
      "Ticket Created",
    ]);
  }, 10000);

  it("generates deterministic IDs for demo values", () => {
    expect(generateTicketId(now, 0)).toBe("MR-20261225-1000");
  });

  it("does not assign a technician to a resolved ticket", () => {
    let ticket = createTicket(
      {
        customerId: "customer-1",
        issueCategory: "Koneksi Internet",
        description: "Internet mati",
      },
      now,
    );
    ticket = assignTechnician(
      ticket,
      {
        name: "Dimas",
        phone: "0812",
        specialty: "Jaringan",
      },
      now,
    );
    ticket = markServiceRestored(ticket, now);
    ticket = confirmResolution(ticket, now);

    expect(
      assignTechnician(
        ticket,
        {
          name: "Dimas",
          phone: "0812",
          specialty: "Jaringan",
        },
        now,
      ),
    ).toBe(ticket);
  });

  it("requires customer confirmation before resolving", () => {
    let ticket = createTicket(
      {
        customerId: "customer-1",
        issueCategory: "Koneksi Internet",
        description: "Internet mati",
      },
      now,
    );

    ticket = assignTechnician(
      ticket,
      {
        name: "Dimas",
        phone: "0812",
        specialty: "Jaringan",
      },
      now,
    );
    ticket = markServiceRestored(ticket, now);

    expect(ticket.status).toBe("Service Restored");
    expect(confirmResolution(ticket, now).status).toBe("Resolved");
  });

  it("never resolves directly from an internal restoration update", () => {
    const ticket = createTicket(
      {
        customerId: "customer-1",
        issueCategory: "Koneksi Internet",
        description: "Internet mati",
      },
      now,
    );
    const restored = markServiceRestored(ticket, now);

    expect(restored).toBe(ticket);
    expect(restored.status).not.toBe("Resolved");
  });

  it("returns a restored ticket to investigation when unresolved", () => {
    let ticket = createTicket(
      {
        customerId: "customer-1",
        issueCategory: "Koneksi Internet",
        description: "Internet mati",
      },
      now,
    );
    ticket = assignTechnician(
      ticket,
      {
        name: "Dimas",
        phone: "0812",
        specialty: "Jaringan",
      },
      now,
    );
    ticket = markServiceRestored(ticket, now);
    ticket = reportUnresolved(ticket, now);

    expect(ticket.status).toBe("In Progress");
    expect(ticket.customerConfirmation).toBe("rejected");
    expect(ticket.timeline.at(-1)?.status).toBe("In Progress");
  });
});
