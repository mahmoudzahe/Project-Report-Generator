import type { Milestone, NextStep, Risk } from "./types/report";

export const OVERALL_STATUS = {
  onTrack: "on-track",
  atRisk: "at-risk",
  offTrack: "off-track",
} as const;

export const OVERALL_STATUS_OPTIONS = [
  { value: OVERALL_STATUS.onTrack, label: "On track" },
  { value: OVERALL_STATUS.atRisk, label: "At risk" },
  { value: OVERALL_STATUS.offTrack, label: "Off track" },
] as const;

export const MILESTONE_STATUS = {
  done: "done",
  inProgress: "in-progress",
  late: "late",
} as const;

export const MILESTONE_STATUS_OPTIONS = [
  { value: MILESTONE_STATUS.done, label: "Done" },
  { value: MILESTONE_STATUS.inProgress, label: "In progress" },
  { value: MILESTONE_STATUS.late, label: "Late" },
] as const;

export const RISK_IMPACT = {
  low: "low",
  medium: "medium",
  high: "high",
} as const;

export const RISK_IMPACT_OPTIONS = [
  { value: RISK_IMPACT.low, label: "Low" },
  { value: RISK_IMPACT.medium, label: "Medium" },
  { value: RISK_IMPACT.high, label: "High" },
] as const;

export const DEFAULT_PRIMARY_COLOR = "#245B78";
export const REPORT_STORAGE_KEY = "project-report-generator.report.v1";
export const MIN_PROGRESS = 0;
export const MAX_PROGRESS = 100;
export const MIN_BUDGET = 0;
export const REPORT_CURRENCY = "USD";
export const LOGO_MIME_TYPES = ["image/png", "image/jpeg"] as const;
export const MAX_LOGO_BYTES = 10 * 1024 * 1024;
export const MAX_LOGO_WIDTH = 1000;
export const MAX_LOGO_HEIGHT = 500;
export const LOGO_JPEG_QUALITY = 0.9;
export const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

export const EMPTY_MILESTONE: Milestone = {
  name: "",
  dueDate: "",
  status: MILESTONE_STATUS.inProgress,
};

export const EMPTY_RISK: Risk = {
  description: "",
  impact: RISK_IMPACT.medium,
  mitigation: "",
};

export const EMPTY_NEXT_STEP: NextStep = { description: "" };
