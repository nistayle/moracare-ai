import { describe, expect, it } from "vitest";
import { mockIncidentService } from "./incident-service";

describe("MockIncidentService", () => {
  it("matches verified incidents for area, service, and issue", () => {
    const incident = mockIncidentService.findMatch({
      area: "Semarang Demo Area",
      serviceType: "MyRepublic Fiber",
      issueCategory: "Koneksi Internet",
    });

    expect(incident?.id).toBe("INC-SMG-001");
    expect(incident?.status).toBe("Verified");
  });

  it("does not expose under-investigation incidents as verified", () => {
    const incident = mockIncidentService.findMatch({
      area: "Semarang Demo Area",
      serviceType: "MyRepublic Fiber",
      issueCategory: "Internet Lambat",
    });

    expect(incident).toBeNull();
  });

  it("lists incidents for a demo area", () => {
    expect(
      mockIncidentService.listForArea("Semarang Demo Area"),
    ).toHaveLength(2);
  });
});
