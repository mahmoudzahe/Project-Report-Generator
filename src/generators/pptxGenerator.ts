import PptxGenJS from "pptxgenjs";
import type { PreparedReport } from "../utils/prepareReport";
import { getContrastColor } from "../utils/colors";
import {
  ARABIC_TEXT_PATTERN,
  PIXELS_PER_INCH,
  PPTX_COLORS,
  PPTX_FONT,
  PPTX_FONT_SIZES,
  PPTX_LAYOUT,
  PPTX_TABLE,
  TEXT_WIDTH_SAFETY,
} from "./pptxConstants";

interface LogoSize {
  width: number;
  height: number;
}

interface TableRowLayout {
  cells: string[];
  height: number;
}

const { width, height, margin, contentTop, contentBottom } = PPTX_LAYOUT;
const contentWidth = width - margin * 2;
const { text, muted, surface, line, white } = PPTX_COLORS;
const { title, heading, body, table, label, figure, footer } = PPTX_FONT_SIZES;

function splitIntoPages<T>(items: T[], pageSize: number): T[][] {
  const pages: T[][] = [];
  for (let index = 0; index < items.length; index += pageSize) {
    pages.push(items.slice(index, index + pageSize));
  }
  return pages;
}

function createTextWrapper() {
  const context = document.createElement("canvas").getContext("2d");
  if (!context) throw new Error("Text measurement is unavailable.");

  return (
    value: string,
    availableWidth: number,
    fontSize: number,
    bold = false,
  ) => {
    context.font = `${bold ? "bold " : ""}${fontSize}pt ${PPTX_FONT}`;
    const limit = availableWidth * PIXELS_PER_INCH * TEXT_WIDTH_SAFETY;
    const lines: string[] = [];

    for (const paragraph of value.split(/\r?\n/)) {
      let current = "";
      for (const word of paragraph.trim().split(/\s+/)) {
        const candidate = current ? `${current} ${word}` : word;
        if (context.measureText(candidate).width <= limit) {
          current = candidate;
          continue;
        }
        if (current) lines.push(current);
        current = "";
        for (const character of word) {
          if (
            current &&
            context.measureText(current + character).width > limit
          ) {
            lines.push(current);
            current = "";
          }
          current += character;
        }
      }
      lines.push(current);
    }
    return lines;
  };
}

async function getLogoSize(data: string): Promise<LogoSize> {
  const image = new Image();
  image.src = data;
  await image.decode();
  if (!image.naturalWidth || !image.naturalHeight) {
    throw new Error("The company logo is invalid.");
  }
  const scale = Math.min(
    PPTX_LAYOUT.logoWidth / image.naturalWidth,
    PPTX_LAYOUT.logoHeight / image.naturalHeight,
  );
  return {
    width: image.naturalWidth * scale,
    height: image.naturalHeight * scale,
  };
}

function addText(
  slide: PptxGenJS.Slide,
  value: string,
  options: PptxGenJS.TextPropsOptions,
) {
  const isArabic = ARABIC_TEXT_PATTERN.test(value);
  slide.addText(value, {
    fontFace: PPTX_FONT,
    color: text,
    margin: 0,
    valign: "top",
    fit: "none",
    breakLine: false,
    rtlMode: isArabic,
    align: isArabic ? "right" : "left",
    ...options,
  });
}

function paginateRows(rows: TableRowLayout[]): TableRowLayout[][] {
  const availableHeight = contentBottom - contentTop - PPTX_TABLE.headerHeight;
  const pages: TableRowLayout[][] = [];
  let current: TableRowLayout[] = [];
  let usedHeight = 0;
  for (const row of rows) {
    if (
      current.length &&
      (usedHeight + row.height > availableHeight ||
        current.length >= PPTX_TABLE.maxRowsPerSlide)
    ) {
      pages.push(current);
      current = [];
      usedHeight = 0;
    }
    current.push(row);
    usedHeight += row.height;
  }
  if (current.length) pages.push(current);
  return pages;
}

export async function createPptx(report: PreparedReport) {
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.title = `${report.project.name} - Status meeting`;
  pptx.subject = "Project status meeting";
  pptx.author = report.project.manager;
  pptx.company = report.project.client;
  pptx.theme = { headFontFace: PPTX_FONT, bodyFontFace: PPTX_FONT };

  const primary = report.branding.primaryColor.slice(1);
  const contrast = getContrastColor(report.branding.primaryColor).slice(1);
  const wrap = createTextWrapper();
  const logo = await getLogoSize(report.branding.logo);
  let slideNumber = 0;

  function newSlide(section: string, notes: string, cover = false) {
    const slide = pptx.addSlide();
    slideNumber += 1;
    slide.background = { color: white };
    slide.addShape(pptx.ShapeType.rect, {
      x: 0,
      y: 0,
      w: width,
      h: PPTX_LAYOUT.headerHeight,
      line: { color: primary, transparency: 100 },
      fill: { color: primary },
    });
    slide.addImage({
      data: report.branding.logo,
      x: width - margin - logo.width,
      y: 0.24 + (PPTX_LAYOUT.logoHeight - logo.height) / 2,
      w: logo.width,
      h: logo.height,
    });
    addText(slide, cover ? "PROJECT STATUS MEETING" : section, {
      x: margin,
      y: 0.4,
      w: contentWidth - PPTX_LAYOUT.logoWidth - 0.3,
      h: 0.55,
      fontSize: cover ? label : heading,
      bold: true,
      valign: "middle",
    });
    slide.addShape(pptx.ShapeType.line, {
      x: margin,
      y: 1.08,
      w: contentWidth,
      h: 0,
      line: { color: line, width: 1 },
    });
    slide.addShape(pptx.ShapeType.line, {
      x: margin,
      y: height - 0.52,
      w: contentWidth,
      h: 0,
      line: { color: line, width: 1 },
    });
    addText(slide, report.period, {
      x: margin,
      y: PPTX_LAYOUT.footerY,
      w: contentWidth - 1,
      h: 0.22,
      fontSize: footer,
      color: muted,
    });
    addText(slide, String(slideNumber), {
      x: width - margin - 0.6,
      y: PPTX_LAYOUT.footerY,
      w: 0.6,
      h: 0.22,
      fontSize: footer,
      color: muted,
      align: "right",
    });
    slide.addNotes(notes);
    return slide;
  }

  function addParagraphSlides(section: string, lines: string[], notes: string) {
    const pages = splitIntoPages(lines, 12);
    pages.forEach((page, index) => {
      const slide = newSlide(
        `${section}${index ? " (continued)" : ""}`,
        `${notes}\n${page.join(" ")}`,
      );
      addText(slide, page.join("\n"), {
        x: margin,
        y: contentTop,
        w: contentWidth,
        h: contentBottom - contentTop,
        fontSize: body,
        lineSpacingMultiple: 1.15,
      });
    });
  }

  function addCover() {
    const projectLines = wrap(report.project.name, contentWidth, title, true);
    const slide = newSlide(
      "",
      `Introduce ${report.project.name}, the client ${report.project.client}, and the reporting period ${report.period}. Confirm the current status: ${report.statusLabel}.`,
      true,
    );
    addText(slide, projectLines.slice(0, 3).join("\n"), {
      x: margin,
      y: 1.55,
      w: contentWidth,
      h: 1.95,
      fontSize: title,
      bold: true,
    });
    addText(slide, report.statusLabel, {
      x: margin,
      y: 3.65,
      w: 2.35,
      h: 0.48,
      fontSize: label,
      bold: true,
      fill: { color: primary },
      color: contrast,
      valign: "middle",
      align: "center",
    });
    const details = [
      { name: "Client", value: report.project.client },
      { name: "Project manager", value: report.project.manager },
      { name: "Reporting period", value: report.period },
    ];
    const columnWidth = contentWidth / details.length;
    const overflow: { name: string; lines: string[] }[] = [];
    details.forEach((detail, index) => {
      const x = margin + index * columnWidth;
      const lines = wrap(detail.value, columnWidth - 0.3, body);
      addText(slide, detail.name.toUpperCase(), {
        x,
        y: 4.7,
        w: columnWidth - 0.3,
        h: 0.3,
        fontSize: label,
        color: muted,
        bold: true,
      });
      addText(slide, lines.slice(0, 3).join("\n"), {
        x,
        y: 5.12,
        w: columnWidth - 0.3,
        h: 1.4,
        fontSize: body,
      });
      if (lines.length > 3)
        overflow.push({
          name: detail.name,
          lines: wrap(detail.value, contentWidth, body),
        });
    });
    if (projectLines.length > 3)
      addParagraphSlides(
        "Project name",
        wrap(report.project.name, contentWidth, body),
        "Full project name.",
      );
    overflow.forEach((detail) =>
      addParagraphSlides(
        detail.name,
        detail.lines,
        `Full ${detail.name.toLowerCase()}.`,
      ),
    );
  }

  function addOverview() {
    const slide = newSlide(
      "Status overview",
      `Overall status is ${report.statusLabel}. Progress is ${report.progressLabel}; budget used is ${report.budgetUsedLabel}; ${report.milestonesLabel} milestones are complete. Discuss the executive summary and confirm any decisions needed.`,
    );
    addText(slide, report.statusLabel, {
      x: margin,
      y: contentTop,
      w: 2.4,
      h: 0.45,
      fontSize: label,
      bold: true,
      fill: { color: primary },
      color: contrast,
      align: "center",
      valign: "middle",
    });
    const figures = [
      { name: "Progress", value: report.progressLabel },
      { name: "Budget used", value: report.budgetUsedLabel },
      { name: "Milestones completed", value: report.milestonesLabel },
    ];
    const gap = 0.2;
    const cardWidth =
      (contentWidth - gap * (figures.length - 1)) / figures.length;
    figures.forEach((item, index) => {
      const x = margin + index * (cardWidth + gap);
      slide.addShape(pptx.ShapeType.rect, {
        x,
        y: 2.16,
        w: cardWidth,
        h: 1.25,
        line: { color: line, transparency: 100 },
        fill: { color: surface },
      });
      slide.addShape(pptx.ShapeType.rect, {
        x,
        y: 2.16,
        w: 0.07,
        h: 1.25,
        line: { color: primary, transparency: 100 },
        fill: { color: primary },
      });
      addText(slide, item.name, {
        x: x + 0.22,
        y: 2.36,
        w: cardWidth - 0.44,
        h: 0.32,
        fontSize: label,
        color: muted,
      });
      addText(slide, item.value, {
        x: x + 0.22,
        y: 2.75,
        w: cardWidth - 0.44,
        h: 0.54,
        fontSize: figure,
        bold: true,
      });
    });
    addText(slide, "Executive summary", {
      x: margin,
      y: 3.77,
      w: contentWidth,
      h: 0.4,
      fontSize: body,
      bold: true,
    });
    const lines = wrap(report.summary, contentWidth, body);
    addText(slide, lines.slice(0, 6).join("\n"), {
      x: margin,
      y: 4.27,
      w: contentWidth,
      h: 2.45,
      fontSize: body,
      lineSpacingMultiple: 1.12,
    });
    if (lines.length > 6)
      addParagraphSlides(
        "Executive summary (continued)",
        lines.slice(6),
        "Continue discussing the executive summary.",
      );
  }

  function addBudget() {
    const slide = newSlide(
      "Budget overview",
      `Planned budget: ${report.plannedLabel}. Spent so far: ${report.spentLabel}. Budget used: ${report.budgetUsedLabel}. Discuss any variance and its effect on the next reporting period.`,
    );
    const chartWidth = contentWidth * 0.68;
    slide.addChart(
      pptx.ChartType.bar,
      [
        {
          name: "Budget (USD)",
          labels: ["Planned", "Spent"],
          values: [report.budget.planned, report.budget.spent],
        },
      ],
      {
        x: margin,
        y: 1.72,
        w: chartWidth,
        h: 4.75,
        barDir: "col",
        chartColors: [primary],
        showLegend: false,
        showTitle: false,
        showValue: false,
        valAxisMinVal: 0,
        valAxisLabelFormatCode: "$#,##0",
        valAxisLabelFontSize: 12,
        catAxisLabelFontSize: 15,
        catAxisLabelColor: text,
        valAxisLabelColor: muted,
        valGridLine: { color: line, size: 0.5 },
        chartArea: { fill: { color: white } },
        plotArea: { fill: { color: white } },
      },
    );
    const x = margin + chartWidth + 0.35;
    const w = width - margin - x;
    const metrics = [
      { name: "Planned budget", value: report.plannedLabel },
      { name: "Spent so far", value: report.spentLabel },
      { name: "Budget used", value: report.budgetUsedLabel },
    ];
    metrics.forEach((metric, index) => {
      const y = 1.75 + index * 1.55;
      addText(slide, metric.name, {
        x,
        y,
        w,
        h: 0.3,
        fontSize: label,
        color: muted,
      });
      addText(slide, metric.value, {
        x,
        y: y + 0.42,
        w,
        h: 0.92,
        fontSize: 24,
        bold: true,
      });
    });
  }

  function addTableSlides(
    section: string,
    headers: string[],
    rows: string[][],
    proportions: readonly number[],
    emptyMessage: string,
    notes: string,
  ) {
    const columns = proportions.map((value) => contentWidth * value);
    const rowLayouts = rows.flatMap((row) => {
      const cells = row.map((cell, index) =>
        wrap(cell, columns[index] - PPTX_TABLE.padding * 2, table),
      );
      const longest = Math.max(...cells.map((cell) => cell.length));
      const parts: TableRowLayout[] = [];
      for (let start = 0; start < longest; start += PPTX_TABLE.maxLinesPerRow) {
        const count = Math.min(PPTX_TABLE.maxLinesPerRow, longest - start);
        parts.push({
          cells: cells.map((cell) =>
            cell.slice(start, start + count).join("\n"),
          ),
          height: Math.max(
            PPTX_TABLE.minRowHeight,
            count * PPTX_TABLE.lineHeight + PPTX_TABLE.padding * 2,
          ),
        });
      }
      return parts;
    });
    const pages = paginateRows(rowLayouts);
    if (!pages.length) {
      const slide = newSlide(section, `${notes} ${emptyMessage}`);
      addText(slide, emptyMessage, {
        x: margin,
        y: contentTop + 0.25,
        w: contentWidth,
        h: 0.6,
        fontSize: body,
        color: muted,
      });
      return;
    }
    pages.forEach((page, index) => {
      const slide = newSlide(
        index ? `${section} (${index + 1}/${pages.length})` : section,
        `${notes} Page ${index + 1} of ${pages.length}. Review the items shown on this slide.`,
      );
      const header: PptxGenJS.TableRow = headers.map((value) => ({
        text: value,
        options: {
          bold: true,
          color: contrast,
          fill: { color: primary },
          align: "left",
        },
      }));
      const data: PptxGenJS.TableRow[] = page.map((row, rowIndex) =>
        row.cells.map((cell, colIndex) => ({
          text: cell,
          options: {
            fill: { color: rowIndex % 2 ? white : surface },
            align: ARABIC_TEXT_PATTERN.test(cell)
              ? "right"
              : colIndex === 1
                ? "center"
                : "left",
            lang: ARABIC_TEXT_PATTERN.test(cell) ? "ar" : "en-US",
          },
        })),
      );
      const rowHeights = [
        PPTX_TABLE.headerHeight,
        ...page.map((row) => row.height),
      ];
      slide.addTable([header, ...data], {
        x: margin,
        y: contentTop,
        w: contentWidth,
        h: rowHeights.reduce((total, value) => total + value, 0),
        colW: columns,
        rowH: rowHeights,
        margin: PPTX_TABLE.padding,
        fontFace: PPTX_FONT,
        fontSize: table,
        color: text,
        valign: "middle",
        border: { type: "none" },
        autoPage: false,
      });
    });
  }

  function addNextSteps() {
    const steps = report.nextSteps.map(
      (step, index) => `${index + 1}. ${step.description}`,
    );
    const lines = steps.flatMap((step) => [
      ...wrap(step, contentWidth, body),
      "",
    ]);
    if (!lines.length) {
      const slide = newSlide(
        "Next steps",
        "Confirm actions for the next reporting period with the team.",
      );
      addText(slide, "No next steps added.", {
        x: margin,
        y: contentTop,
        w: contentWidth,
        h: 0.5,
        fontSize: body,
        color: muted,
      });
      return;
    }
    addParagraphSlides(
      "Next steps",
      lines,
      "Agree on the actions for the next reporting period and confirm ownership.",
    );
  }

  addCover();
  addOverview();
  addBudget();
  addTableSlides(
    "Milestones",
    ["Milestone", "Due date", "Status"],
    report.milestones.map((item) => [
      item.name,
      item.dueDateLabel,
      item.statusLabel,
    ]),
    PPTX_TABLE.milestoneColumns,
    "No milestones added.",
    "Review completed milestones, highlight late items and confirm the remaining deadlines.",
  );
  addTableSlides(
    "Risks",
    ["Risk", "Impact", "Mitigation"],
    report.risks.map((item) => [
      item.description,
      item.impactLabel,
      item.mitigation,
    ]),
    PPTX_TABLE.riskColumns,
    "No risks added.",
    "Review risk impact and agree on mitigation actions and any required escalation.",
  );
  addNextSteps();
  return pptx;
}

export async function exportPptx(report: PreparedReport): Promise<void> {
  const pptx = await createPptx(report);
  await pptx.writeFile({
    fileName: `${report.fileName}.pptx`,
    compression: true,
  });
}
