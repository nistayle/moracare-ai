export type TechnicianVisitStatus =
  | "Not Scheduled"
  | "Scheduled"
  | "On The Way"
  | "Arrived"
  | "Service In Progress"
  | "Completed";

export interface Technician {
  id: string;
  name: string;
  phone: string;
  specialty: string;
  appointmentDate?: string;
  appointmentTime?: string;
  visitStatus: TechnicianVisitStatus;
  lastStatusUpdate?: string;
  simulated: true;
}
