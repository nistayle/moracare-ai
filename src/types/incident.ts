export type IncidentStatus =
  | "Verified"
  | "Under Investigation"
  | "Monitoring"
  | "Resolved";

export interface Incident {
  id: string;
  area: string;
  serviceType: "MyRepublic Fiber" | "MyRepublic Air";
  issueCategory: string;
  status: IncidentStatus;
  affectedReports: number;
  lastUpdate: string;
  summary: string;
  simulated: true;
}
