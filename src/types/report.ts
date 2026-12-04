export type OverallStatus = "on-track" | "at-risk" | "off-track";
export type MilestoneStatus = "done" | "in-progress" | "late";
export type RiskImpact = "low" | "medium" | "high";

export interface ProjectInformation {
  name: string;
  client: string;
  manager: string;
  periodStart: string;
  periodEnd: string;
}

export interface Milestone {
  name: string;
  dueDate: string;
  status: MilestoneStatus;
}

export interface Risk {
  description: string;
  impact: RiskImpact;
  mitigation: string;
}

export interface NextStep {
  description: string;
}

export interface Branding {
  logo: string;
  primaryColor: string;
}

export interface Budget {
  planned: number;
  spent: number;
}

export interface ProjectReport {
  project: ProjectInformation;
  overallStatus: OverallStatus;
  summary: string;
  progress: number;
  budget: Budget;
  milestones: Milestone[];
  risks: Risk[];
  nextSteps: NextStep[];
  branding: Branding;
}

export type ReportDraft = Omit<ProjectReport, "progress" | "budget"> & {
  progress: number | null;
  budget: { planned: number | null; spent: number | null };
};
