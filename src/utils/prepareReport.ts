import {
  MILESTONE_STATUS_OPTIONS,
  OVERALL_STATUS_OPTIONS,
  RISK_IMPACT_OPTIONS,
} from "../constants";
import type { ProjectReport, ReportDraft } from "../types/report";
import {
  formatMoney,
  formatPercent,
  getReportFigures,
} from "./reportAnalytics";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function formatDate(value: string) {
  return dateFormatter.format(new Date(`${value}T00:00:00Z`));
}

function getLabel(
  value: string,
  options: readonly { value: string; label: string }[],
) {
  return options.find((option) => option.value === value)?.label ?? value;
}

export function prepareReport(draft: ReportDraft) {
  const {
    progress,
    budget: { planned, spent },
  } = draft;
  if (progress === null || planned === null || spent === null) {
    throw new Error("Complete the progress and budget fields.");
  }

  const report: ProjectReport = {
    ...draft,
    project: {
      ...draft.project,
      name: draft.project.name.trim(),
      client: draft.project.client.trim(),
      manager: draft.project.manager.trim(),
    },
    summary: draft.summary.trim(),
    progress,
    budget: { planned, spent },
    milestones: draft.milestones.map((item) => ({
      ...item,
      name: item.name.trim(),
    })),
    risks: draft.risks.map((item) => ({
      ...item,
      description: item.description.trim(),
      mitigation: item.mitigation.trim(),
    })),
    nextSteps: draft.nextSteps.map((item) => ({
      description: item.description.trim(),
    })),
    branding: { ...draft.branding },
  };
  const figures = getReportFigures(report);
  const projectSlug =
    report.project.name
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\p{M}]+/gu, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "project";

  return {
    ...report,
    period: `${formatDate(report.project.periodStart)} - ${formatDate(report.project.periodEnd)}`,
    statusLabel: getLabel(report.overallStatus, OVERALL_STATUS_OPTIONS),
    figures,
    progressLabel: formatPercent(figures.progress),
    budgetUsedLabel: formatPercent(figures.budgetUsed),
    plannedLabel: formatMoney(planned),
    spentLabel: formatMoney(spent),
    milestonesLabel: `${figures.milestonesCompleted} / ${figures.milestonesTotal}`,
    milestones: report.milestones.map((item) => ({
      ...item,
      dueDateLabel: formatDate(item.dueDate),
      statusLabel: getLabel(item.status, MILESTONE_STATUS_OPTIONS),
    })),
    risks: report.risks.map((item) => ({
      ...item,
      impactLabel: getLabel(item.impact, RISK_IMPACT_OPTIONS),
    })),
    generatedOn: new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date()),
    fileName: `${projectSlug}-status-report-${report.project.periodEnd}`,
  };
}

export type PreparedReport = ReturnType<typeof prepareReport>;
