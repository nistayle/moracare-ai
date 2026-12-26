import { describe, expect, it } from "vitest";
import {
  assignTechnician,
  confirmResolution,
  createTicket,
  escalateTicket,
  generateTicketId,
  markServiceRestored,
  reportUnresolved,
  startDiagnosis,
  startTechnicianProgress,
  verifyIncident,
} from "./ticket-engine";

const now = new Date("2026-12-25T12:00:00Z");

function createDemoTicket() {
  return createTicket(
    {
      customerId: "customer-1",
      customerReference: "MR-204891",
      serviceType: "MyRepublic Fiber",
      issueCategory: "Koneksi Internet",
      description: "Internet mati",
    },
    now,
  );
}

function prepareTechnicianTicket() {
  let ticket = createDemoTicket();
  ticket = startDiagnosis(ticket, now);
  ticket = verifyIncident(ticket, "INC-SMG-001", now);
  ticket = escalateTicket(ticket, now);
  ticket = assignTechnician(
    ticket,
    {
      id: "TECH-001",
      name: "Dimas",
      phone: "0812",
      specialty: "Jaringan",
      visitStatus: "Scheduled",
      simulated: true,
    },
    now,
  );
  return startTechnicianProgress(ticket, now);
}

describe("ticket-engine", () => {
  it("creates unique ticket IDs and a report-received timeline", () => {
    const first = createDemoTicket();
    const second = createTicket(
      {
        customerId: "customer-1",
        customerReference: "MR-204891",
        serviceType: "MyRepublic Fiber",
        issueCategory: "Koneksi Internet",
        description: "Internet mati",
      },
      now,
      0.9,
    );

    expect(first.id).not.toBe(second.id);
    expect(first.timeline.map((item) => item.status)).toEqual([
      "Report Received",
    ]);
  }, 10000);

  it("generates deterministic IDs for demo values", () => {
    expect(generateTicketId(now, 0)).toBe("MR-20261225-1000");
  });

  it("supports the complete service journey lifecycle", () => {
    const ticket = prepareTechnicianTicket();

    expect(ticket.status).toBe("Technician On Progress");
    expect(ticket.incidentId).toBe("INC-SMG-001");
    expect(ticket.timeline.map((item) => item.status)).toEqual([
      "Report Received",
      "Diagnosis in Progress",
      "Incident Verification",
      "Ticket Escalated",
      "Technician Scheduled",
      "Technician On Progress",
    ]);
  });

  it("requires customer confirmation before resolving", () => {
    let ticket = prepareTechnicianTicket();
    ticket = markServiceRestored(ticket, now);

    expect(ticket.status).toBe("Resolution Pending Confirmation");
    expect(confirmResolution(ticket, now).status).toBe("Resolved");
    expect(confirmResolution(ticket, now).confirmationTimestamp).toBeTruthy();
  });

  it("never resolves directly from an internal restoration update", () => {
    const ticket = createDemoTicket();
    const restored = markServiceRestored(ticket, now);

    expect(restored).toBe(ticket);
    expect(restored.status).not.toBe("Resolved");
  });

  it("returns an unresolved ticket to technician progress", () => {
    let ticket = prepareTechnicianTicket();
    ticket = markServiceRestored(ticket, now);
    ticket = reportUnresolved(ticket, now);

    expect(ticket.status).toBe("Technician On Progress");
    expect(ticket.customerConfirmation).toBe("rejected");
    expect(ticket.timeline.at(-1)?.status).toBe("Technician On Progress");
  });

  it("does not assign a technician to a resolved ticket", () => {
    let ticket = prepareTechnicianTicket();
    ticket = markServiceRestored(ticket, now);
    ticket = confirmResolution(ticket, now);

    expect(
      assignTechnician(
        ticket,
        {
          id: "TECH-001",
          name: "Dimas",
          phone: "0812",
          specialty: "Jaringan",
          visitStatus: "Scheduled",
          simulated: true,
        },
        now,
      ),
    ).toBe(ticket);
  });
});
