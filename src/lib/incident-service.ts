import type {
  IncidentMatchInput,
  IncidentService,
} from "../services/incident-service";
import type { Incident } from "../types/incident";
import { demoIncidents } from "./mock-data/incidents";

export class MockIncidentService implements IncidentService {
  findMatch(input: IncidentMatchInput): Incident | null {
    const match = demoIncidents.find(
      (incident) =>
        incident.status === "Verified" &&
        incident.area.toLowerCase() === input.area.toLowerCase() &&
        incident.serviceType === input.serviceType &&
        incident.issueCategory.toLowerCase() ===
          input.issueCategory.toLowerCase(),
    );
    return match ?? null;
  }

  listForArea(area: string): Incident[] {
    return demoIncidents.filter(
      (incident) =>
        incident.area.toLowerCase() === area.toLowerCase(),
    );
  }
}

export const mockIncidentService = new MockIncidentService();
