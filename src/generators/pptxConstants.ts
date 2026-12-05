export const PPTX_LAYOUT = {
  width: 40 / 3,
  height: 7.5,
  margin: 0.65,
  headerHeight: 0.12,
  contentTop: 1.45,
  contentBottom: 6.83,
  footerY: 7.12,
  logoWidth: 2.05,
  logoHeight: 0.62,
} as const;

export const PPTX_FONT = "Arial";

export const PPTX_COLORS = {
  text: "182B39",
  muted: "506476",
  surface: "F3F6F8",
  line: "DCE4E9",
  white: "FFFFFF",
} as const;

export const PPTX_FONT_SIZES = {
  title: 34,
  heading: 27,
  body: 20,
  table: 17,
  label: 13,
  figure: 30,
  footer: 10,
} as const;

export const PPTX_TABLE = {
  headerHeight: 0.52,
  minRowHeight: 0.55,
  padding: 0.1,
  lineHeight: 0.32,
  maxLinesPerRow: 5,
  maxRowsPerSlide: 7,
  milestoneColumns: [0.58, 0.22, 0.2],
  riskColumns: [0.39, 0.15, 0.46],
} as const;

export const PIXELS_PER_INCH = 96;
export const TEXT_WIDTH_SAFETY = 0.88;
export const ARABIC_TEXT_PATTERN = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
