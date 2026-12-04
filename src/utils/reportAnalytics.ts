import { MAX_PROGRESS, MILESTONE_STATUS, REPORT_CURRENCY } from "../constants";
import type { ReportDraft } from "../types/report";

export function getReportFigures(report: ReportDraft) {
  const { planned, spent } = report.budget;
  const budgetUsed =
    planned !== null && planned > 0 && spent !== null
      ? (spent / planned) * MAX_PROGRESS
      : null;

  return {
    progress: report.progress,
    budgetUsed,
    milestonesCompleted: report.milestones.filter(
      (milestone) => milestone.status === MILESTONE_STATUS.done,
    ).length,
    milestonesTotal: report.milestones.length,
  };
}

export function formatMoney(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: REPORT_CURRENCY,
  }).format(amount);
}

export function formatPercent(amount: number | null): string {
  return amount === null ? "N/A" : `${Number(amount.toFixed(1))}%`;
}
