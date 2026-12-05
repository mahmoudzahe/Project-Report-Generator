import { OVERALL_STATUS } from "../constants";
import type { OverallStatus } from "../types/report";

export const PDF_LAYOUT = {
  margin: 16,
  top: 23,
  bottom: 18,
  firstPageTop: 38,
  sectionGap: 6,
  headingMinSpace: 22,
  metadataMinSpace: 17,
  paragraphGap: 2,
  titleGap: 4,
  nextStepMinSpace: 10,
  nextStepIndent: 8,
  dividerWidth: 0.25,
} as const;

export const PDF_FONT_SIZES = {
  body: 10,
  heading: 13,
  title: 23,
  metadataLabel: 8,
  metadataValue: 11,
  figureLabel: 9,
  figureValue: 19,
  table: 9.5,
  footer: 8,
} as const;

export const PDF_COLORS = {
  text: "#182B39",
  muted: "#506476",
  line: "#DCE4E9",
  surface: "#F3F6F8",
  white: "#FFFFFF",
} as const;

export const STATUS_COLORS: Record<
  OverallStatus,
  { background: string; text: string }
> = {
  [OVERALL_STATUS.onTrack]: { background: "#E7F4EC", text: "#17623B" },
  [OVERALL_STATUS.atRisk]: { background: "#FFF1D6", text: "#825200" },
  [OVERALL_STATUS.offTrack]: { background: "#FDE9E7", text: "#9F241B" },
};

export const PDF_HEADER = {
  accentHeight: 3,
  firstTitleY: 19,
  firstDividerY: 32,
  titleY: 13,
  dividerY: 17,
  logoTop: 8,
  logoWidth: 50,
  logoHeight: 19,
} as const;

export const PDF_BADGE = {
  height: 8,
  paddingX: 4,
  radius: 2,
  textY: 5.5,
  totalHeight: 12,
} as const;

export const PDF_FIGURES = {
  gap: 3,
  height: 25,
  radius: 2,
  accentX: 3,
  accentY: 4,
  accentWidth: 1,
  textX: 7,
  labelY: 9,
  valueY: 19,
  valueWidthInset: 12,
  budgetSpace: 14,
  budgetGap: 4,
} as const;

export const PDF_TABLE_LAYOUT = {
  minSpace: 32,
  cellPadding: 3,
  titlePadding: { top: 2, right: 0, bottom: 3, left: 0 },
  milestoneDateWidth: 34,
  milestoneStatusWidth: 31,
  riskDescriptionWidth: 65,
  riskImpactWidth: 24,
} as const;

export const PDF_FOOTER = {
  dividerFromBottom: 14,
  textFromBottom: 8,
} as const;

export const PDF_FONT = "helvetica";
export const ARABIC_FONT = "NotoSansArabic";
export const ARABIC_PATTERN =
  /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
export const POINT_TO_MM = 25.4 / 72;
export const LINE_HEIGHT_FACTOR = 1.4;
