import type {
  DiagnosticContext,
  DiagnosticResult,
} from "@/types/diagnosis";

export interface DiagnosisService {
  process(
    context: DiagnosticContext,
    message: string,
  ): DiagnosticResult;
}
