import { describe, expect, it } from "vitest";
import { RuleBasedDiagnosticEngine } from "./rule-based-diagnostic-engine";
import type { DiagnosticContext } from "../types/diagnosis";

const engine = new RuleBasedDiagnosticEngine();

function initialContext(
  overrides: Partial<DiagnosticContext> = {},
): DiagnosticContext {
  return {
    category: null,
    stage: "idle",
    attempts: 0,
    ...overrides,
  };
}

describe("RuleBasedDiagnosticEngine", () => {
  it.each([
    ["Internet saya mati", "internet_unavailable"],
    ["Internet saya lambat", "slow_internet"],
    ["WiFi terhubung tapi tidak ada internet", "wifi_issue"],
    ["Ada gangguan jaringan di area saya", "potential_network_disruption"],
    ["Tolong bantu cek", "unknown_issue"],
  ])("classifies %s", (message, expected) => {
    expect(engine.classify(message)).toBe(expected);
  });

  it("uses contextual follow-up questions for unavailable internet", () => {
    const first = engine.process(
      initialContext(),
      "Internet saya tiba-tiba mati",
    );
    expect(first.context.stage).toBe("awaiting_scope");
    expect(first.response).toContain("semua perangkat");

    const second = engine.process(first.context, "Semua perangkat");
    expect(second.context.stage).toBe("awaiting_router_state");
    expect(second.response).toContain("lampu LOS");

    const third = engine.process(second.context, "Lampu LOS normal");
    expect(third.context.stage).toBe("awaiting_reboot_result");
    expect(third.response).toContain("30 detik");
  });

  it("recommends a ticket when unavailable internet troubleshooting fails", () => {
    let result = engine.process(
      initialContext(),
      "Internet saya mati",
    );
    result = engine.process(result.context, "Semua perangkat");
    result = engine.process(result.context, "Lampu LOS normal");
    result = engine.process(result.context, "Masih bermasalah");

    expect(result.ticketRecommended).toBe(true);
    expect(result.context.stage).toBe("ticket_recommended");
    expect(result.response).toContain("membuat tiket");
  });

  it("resolves a single-device issue after restart", () => {
    let result = engine.process(initialContext(), "Internet mati");
    result = engine.process(result.context, "Hanya satu perangkat");
    result = engine.process(result.context, "Sudah normal");

    expect(result.resolved).toBe(true);
    expect(result.context.stage).toBe("resolved");
  });

  it("handles slow internet with all-device troubleshooting", () => {
    let result = engine.process(initialContext(), "Internet saya lambat");
    result = engine.process(result.context, "Semua perangkat");

    expect(result.context.stage).toBe("awaiting_reboot_result");
    expect(result.response).toContain("router");
  });

  it("handles WiFi connected but no internet", () => {
    let result = engine.process(
      initialContext(),
      "WiFi terhubung tapi tidak ada internet",
    );
    result = engine.process(
      result.context,
      "WiFi terhubung, internet tidak ada",
    );

    expect(result.context.stage).toBe("awaiting_reboot_result");
    expect(result.response).toContain("router");
  });

  it("labels potential network disruption as simulated data", () => {
    const result = engine.process(
      initialContext(),
      "Ada gangguan jaringan di area saya",
    );

    expect(result.category).toBe("potential_network_disruption");
    expect(result.context.stage).toBe("awaiting_network_confirmation");
    expect(result.response).toContain("Simulasi");
  });

  it("uses unknown issue follow-up and reclassifies the detail", () => {
    let result = engine.process(initialContext(), "Tolong bantu cek");
    expect(result.context.stage).toBe("awaiting_unknown_detail");

    result = engine.process(result.context, "Internet saya lambat");
    expect(result.category).toBe("slow_internet");
    expect(result.context.stage).toBe("awaiting_scope");
  });

  it("starts a new unavailable-internet flow after resolution", () => {
    let result = engine.process(initialContext(), "Internet mati");
    result = engine.process(result.context, "Hanya satu perangkat");
    result = engine.process(result.context, "Sudah normal");
    result = engine.process(result.context, "Laporkan Gangguan");

    expect(result.category).toBe("internet_unavailable");
    expect(result.context.stage).toBe("awaiting_scope");
  });
});
