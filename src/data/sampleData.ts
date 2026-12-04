import {
  DEFAULT_PRIMARY_COLOR,
  MILESTONE_STATUS,
  OVERALL_STATUS,
  RISK_IMPACT,
} from "../constants";
import type { ProjectReport, ReportDraft } from "../types/report";
import sampleLogo from "../assets/sample-logo.png?inline";

export function createEmptyReport(): ReportDraft {
  return {
    project: {
      name: "",
      client: "",
      manager: "",
      periodStart: "",
      periodEnd: "",
    },
    overallStatus: OVERALL_STATUS.onTrack,
    summary: "",
    progress: null,
    budget: { planned: null, spent: null },
    milestones: [],
    risks: [],
    nextSteps: [],
    branding: { logo: "", primaryColor: DEFAULT_PRIMARY_COLOR },
  };
}

export function createSampleReport(): ProjectReport {
  return {
    project: {
      name: "Customer Support Portal",
      client: "Meridian Retail",
      manager: "Lina Haddad",
      periodStart: "2026-11-16",
      periodEnd: "2026-11-30",
    },
    overallStatus: OVERALL_STATUS.atRisk,
    summary:
      "The portal is 65% complete. Core authentication, account management and the ticket workflow are ready. Integration testing is in progress, but a delay in the client's API credentials may affect the planned acceptance testing date.",
    progress: 65,
    budget: { planned: 48000, spent: 30240 },
    milestones: [
      {
        name: "Requirements and scope approval",
        dueDate: "2026-10-23",
        status: MILESTONE_STATUS.done,
      },
      {
        name: "UI design and prototype",
        dueDate: "2026-11-02",
        status: MILESTONE_STATUS.done,
      },
      {
        name: "Core ticket management",
        dueDate: "2026-11-20",
        status: MILESTONE_STATUS.done,
      },
      {
        name: "Client API integration",
        dueDate: "2026-11-27",
        status: MILESTONE_STATUS.late,
      },
      {
        name: "Integration and QA testing",
        dueDate: "2026-12-04",
        status: MILESTONE_STATUS.inProgress,
      },
      {
        name: "User acceptance testing",
        dueDate: "2026-12-11",
        status: MILESTONE_STATUS.inProgress,
      },
    ],
    risks: [
      {
        description: "Client API credentials have not been provided.",
        impact: RISK_IMPACT.high,
        mitigation:
          "Escalate to the client technical lead and use mock responses for independent testing.",
      },
      {
        description: "Additional reporting requirements may expand the scope.",
        impact: RISK_IMPACT.medium,
        mitigation:
          "Confirm the acceptance criteria and review changes before development.",
      },
    ],
    nextSteps: [
      {
        description:
          "Complete the API integration and validate the end-to-end ticket workflow.",
      },
      {
        description:
          "Resolve QA defects and prepare the user acceptance testing checklist.",
      },
      { description: "Confirm the revised integration date with the client." },
    ],
    branding: { logo: sampleLogo, primaryColor: DEFAULT_PRIMARY_COLOR },
  };
}
