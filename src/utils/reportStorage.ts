import {
  MILESTONE_STATUS_OPTIONS,
  OVERALL_STATUS_OPTIONS,
  REPORT_STORAGE_KEY,
  RISK_IMPACT_OPTIONS,
} from "../constants";
import { createEmptyReport } from "../data/sampleData";
import type { ReportDraft } from "../types/report";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasStrings(value: Record<string, unknown>, keys: string[]): boolean {
  return keys.every((key) => typeof value[key] === "string");
}

function isDraftNumber(value: unknown): boolean {
  return (
    value === null || (typeof value === "number" && Number.isFinite(value))
  );
}

function isOption(
  value: unknown,
  options: readonly { value: string }[],
): boolean {
  return options.some((option) => option.value === value);
}

function isReportDraft(value: unknown): value is ReportDraft {
  if (!isRecord(value)) return false;
  const { project, budget, milestones, risks, nextSteps, branding } = value;

  return (
    isRecord(project) &&
    hasStrings(project, [
      "name",
      "client",
      "manager",
      "periodStart",
      "periodEnd",
    ]) &&
    isOption(value.overallStatus, OVERALL_STATUS_OPTIONS) &&
    typeof value.summary === "string" &&
    isDraftNumber(value.progress) &&
    isRecord(budget) &&
    isDraftNumber(budget.planned) &&
    isDraftNumber(budget.spent) &&
    Array.isArray(milestones) &&
    milestones.every(
      (item: unknown) =>
        isRecord(item) &&
        hasStrings(item, ["name", "dueDate"]) &&
        isOption(item.status, MILESTONE_STATUS_OPTIONS),
    ) &&
    Array.isArray(risks) &&
    risks.every(
      (item: unknown) =>
        isRecord(item) &&
        hasStrings(item, ["description", "mitigation"]) &&
        isOption(item.impact, RISK_IMPACT_OPTIONS),
    ) &&
    Array.isArray(nextSteps) &&
    nextSteps.every(
      (item: unknown) => isRecord(item) && typeof item.description === "string",
    ) &&
    isRecord(branding) &&
    hasStrings(branding, ["logo", "primaryColor"])
  );
}

export function loadReport(): { draft: ReportDraft; error: string } {
  try {
    const stored = localStorage.getItem(REPORT_STORAGE_KEY);
    if (stored === null) return { draft: createEmptyReport(), error: "" };
    const parsed: unknown = JSON.parse(stored);
    if (isReportDraft(parsed)) return { draft: parsed, error: "" };
  } catch {
    return {
      draft: createEmptyReport(),
      error:
        "Saved report could not be loaded. Your browser storage may be unavailable.",
    };
  }
  return {
    draft: createEmptyReport(),
    error: "Saved report could not be restored. A blank report was opened.",
  };
}

export function saveReport(report: ReportDraft): string {
  try {
    localStorage.setItem(REPORT_STORAGE_KEY, JSON.stringify(report));
    return "";
  } catch {
    return "Could not save the report in this browser. Check available storage before refreshing.";
  }
}
