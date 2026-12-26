import type {
  DiagnosticCategory,
  DiagnosticContext,
  DiagnosticResult,
} from "../types/diagnosis";

export interface DiagnosticEngine {
  classify(message: string): DiagnosticCategory;
  process(
    context: DiagnosticContext,
    message: string,
  ): DiagnosticResult;
}
