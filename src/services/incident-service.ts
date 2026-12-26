import type { Incident } from "@/types/incident";

export interface IncidentMatchInput {
  area: string;
  serviceType: "MyRepublic Fiber" | "MyRepublic Air";
  issueCategory: string;
}

export interface IncidentService {
  findMatch(input: IncidentMatchInput): Incident | null;
  listForArea(area: string): Incident[];
}
