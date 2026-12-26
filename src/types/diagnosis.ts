export type DiagnosticCategory =
  | "internet_unavailable"
  | "slow_internet"
  | "wifi_issue"
  | "unstable_connection"
  | "router_modem_issue"
  | "other_issue"
  | "potential_network_disruption"
  | "unknown_issue";

export type DiagnosticStage =
  | "idle"
  | "awaiting_scope"
  | "awaiting_router_power"
  | "awaiting_indicator"
  | "awaiting_other_devices"
  | "awaiting_connection_type"
  | "awaiting_unstable_detail"
  | "awaiting_router_state"
  | "awaiting_reboot_result"
  | "awaiting_device_restart"
  | "awaiting_wifi_state"
  | "awaiting_network_confirmation"
  | "awaiting_unknown_detail"
  | "ticket_recommended"
  | "resolved";

export interface DiagnosticContext {
  category: DiagnosticCategory | null;
  stage: DiagnosticStage;
  deviceScope?: "all" | "one" | "unknown";
  attempts: number;
}

export interface DiagnosticResult {
  context: DiagnosticContext;
  category: DiagnosticCategory;
  response: string;
  quickReplies: string[];
  ticketRecommended: boolean;
  resolved: boolean;
}
