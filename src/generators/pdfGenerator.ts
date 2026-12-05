import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";
import type { CellInput, UserOptions } from "jspdf-autotable";
import arabicFontUrl from "@expo-google-fonts/noto-sans-arabic/400Regular/NotoSansArabic_400Regular.ttf?url";
import type { PreparedReport } from "../utils/prepareReport";
import { getContrastColor } from "../utils/colors";
import {
  ARABIC_FONT,
  ARABIC_PATTERN,
  LINE_HEIGHT_FACTOR,
  PDF_BADGE,
  PDF_COLORS,
  PDF_FIGURES,
  PDF_FONT,
  PDF_FONT_SIZES,
  PDF_FOOTER,
  PDF_HEADER,
  PDF_LAYOUT,
  PDF_TABLE_LAYOUT,
  POINT_TO_MM,
  STATUS_COLORS,
} from "./pdfConstants";

function containsArabic(report: PreparedReport) {
  const { project, summary, milestones, risks, nextSteps } = report;
  return [
    project.name,
    project.client,
    project.manager,
    summary,
    ...milestones.map((item) => item.name),
    ...risks.flatMap((item) => [item.description, item.mitigation]),
    ...nextSteps.map((item) => item.description),
  ].some((text) => ARABIC_PATTERN.test(text));
}

async function registerArabicFont(doc: jsPDF) {
  const response = await fetch(arabicFontUrl);
  if (!response.ok) throw new Error("Could not load the Arabic font.");
  const bytes = new Uint8Array(await response.arrayBuffer());
  let binary = "";
  for (let index = 0; index < bytes.length; index += 1) {
    binary += String.fromCharCode(bytes[index]);
  }
  doc.addFileToVFS(`${ARABIC_FONT}.ttf`, binary);
  doc.addFont(`${ARABIC_FONT}.ttf`, ARABIC_FONT, "normal");
}

export async function createPdf(report: PreparedReport): Promise<jsPDF> {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
    putOnlyUsedFonts: true,
  });
  if (containsArabic(report)) await registerArabicFont(doc);

  const { margin, top, bottom, sectionGap, paragraphGap } = PDF_LAYOUT;
  const { body: bodySize, heading: headingSize } = PDF_FONT_SIZES;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - margin * 2;
  const contentBottom = pageHeight - bottom;
  const brand = report.branding.primaryColor;
  const drawnPages = new Set<number>();
  let y: number = top;

  doc.setProperties({
    title: `${report.project.name} - Project status report`,
    subject: report.period,
    author: report.project.manager,
  });

  function setText(
    text: string,
    size: number,
    bold = false,
    color: string = PDF_COLORS.text,
  ) {
    const arabic = ARABIC_PATTERN.test(text);
    doc.setFont(
      arabic ? ARABIC_FONT : PDF_FONT,
      arabic || !bold ? "normal" : "bold",
    );
    doc.setFontSize(size);
    doc.setTextColor(color);
  }

  function drawPageHeader(first = false) {
    const page = doc.getNumberOfPages();
    if (drawnPages.has(page)) return;
    drawnPages.add(page);
    doc.setFillColor(brand);
    doc.rect(0, 0, pageWidth, PDF_HEADER.accentHeight, "F");
    setText("Project status report", first ? headingSize : bodySize, true);
    doc.text(
      "PROJECT STATUS REPORT",
      margin,
      first ? PDF_HEADER.firstTitleY : PDF_HEADER.titleY,
    );
    const dividerY = first ? PDF_HEADER.firstDividerY : PDF_HEADER.dividerY;
    doc.setDrawColor(PDF_COLORS.line);
    doc.setLineWidth(PDF_LAYOUT.dividerWidth);
    doc.line(margin, dividerY, pageWidth - margin, dividerY);
  }

  function ensureSpace(height: number) {
    if (y + height <= contentBottom) return;
    doc.addPage();
    drawPageHeader();
    y = top;
  }

  function writeText(
    text: string,
    size: number = bodySize,
    bold = false,
    color: string = PDF_COLORS.text,
    x: number = margin,
    width: number = contentWidth,
  ) {
    setText(text, size, bold, color);
    const lines: string[] = doc.splitTextToSize(text, width);
    const baseline = size * POINT_TO_MM;
    const lineHeight = baseline * LINE_HEIGHT_FACTOR;
    for (const line of lines) {
      ensureSpace(lineHeight);
      setText(line, size, bold, color);
      const rtl = ARABIC_PATTERN.test(line);
      doc.text(line, rtl ? x + width : x, y + baseline, {
        align: rtl ? "right" : "left",
      });
      y += lineHeight;
    }
  }

  function heading(text: string) {
    ensureSpace(PDF_LAYOUT.headingMinSpace);
    writeText(text, headingSize, true);
    y += paragraphGap;
  }

  function metadata(label: string, value: string) {
    ensureSpace(PDF_LAYOUT.metadataMinSpace);
    writeText(
      label.toUpperCase(),
      PDF_FONT_SIZES.metadataLabel,
      true,
      PDF_COLORS.muted,
    );
    writeText(value, PDF_FONT_SIZES.metadataValue);
    y += paragraphGap;
  }

  function drawLogo() {
    const logo = report.branding.logo;
    const properties = doc.getImageProperties(logo);
    if (!properties.width || !properties.height)
      throw new Error("The company logo is invalid.");
    const { logoWidth, logoHeight, logoTop } = PDF_HEADER;
    const scale = Math.min(
      logoWidth / properties.width,
      logoHeight / properties.height,
    );
    const width = properties.width * scale;
    const height = properties.height * scale;
    doc.addImage(
      logo,
      logo.startsWith("data:image/jpeg") ? "JPEG" : "PNG",
      pageWidth - margin - width,
      logoTop + (logoHeight - height) / 2,
      width,
      height,
    );
  }

  function drawStatus() {
    const { height, paddingX, radius, textY, totalHeight } = PDF_BADGE;
    ensureSpace(totalHeight);
    const status = STATUS_COLORS[report.overallStatus];
    setText(report.statusLabel, bodySize, true, status.text);
    const width = doc.getTextWidth(report.statusLabel) + paddingX * 2;
    doc.setFillColor(status.background);
    doc.roundedRect(margin, y, width, height, radius, radius, "F");
    doc.text(report.statusLabel, margin + paddingX, y + textY);
    y += totalHeight;
  }

  function drawFigures() {
    const cards = [
      { title: "Progress", value: report.progressLabel },
      { title: "Budget used", value: report.budgetUsedLabel },
      { title: "Milestones completed", value: report.milestonesLabel },
    ];
    const {
      gap,
      height,
      radius,
      accentX,
      accentY,
      accentWidth,
      textX,
      labelY,
      valueY,
      valueWidthInset,
      budgetSpace,
      budgetGap,
    } = PDF_FIGURES;
    const { figureLabel, figureValue } = PDF_FONT_SIZES;
    const width = (contentWidth - gap * (cards.length - 1)) / cards.length;
    ensureSpace(height + budgetSpace);
    cards.forEach((card, index) => {
      const x = margin + index * (width + gap);
      doc.setFillColor(PDF_COLORS.surface);
      doc.roundedRect(x, y, width, height, radius, radius, "F");
      doc.setFillColor(brand);
      doc.rect(
        x + accentX,
        y + accentY,
        accentWidth,
        height - accentY * 2,
        "F",
      );
      setText(card.title, figureLabel, false, PDF_COLORS.muted);
      doc.text(card.title, x + textX, y + labelY);
      setText(card.value, figureValue, true);
      const valueWidth = doc.getTextWidth(card.value);
      const availableWidth = width - valueWidthInset;
      if (valueWidth > availableWidth)
        doc.setFontSize((figureValue * availableWidth) / valueWidth);
      doc.text(card.value, x + textX, y + valueY);
    });
    y += height + budgetGap;
    writeText(
      `Planned: ${report.plannedLabel}     Spent: ${report.spentLabel}`,
      bodySize,
      false,
      PDF_COLORS.muted,
    );
    y += sectionGap;
  }

  function drawTable(
    title: string,
    columns: string[],
    rows: CellInput[][],
    columnStyles: UserOptions["columnStyles"],
    emptyMessage: string,
  ) {
    ensureSpace(PDF_TABLE_LAYOUT.minSpace);
    autoTable(doc, {
      startY: y,
      margin: { top, right: margin, bottom, left: margin },
      head: [
        [
          {
            content: title,
            colSpan: columns.length,
            styles: {
              fillColor: PDF_COLORS.white,
              textColor: PDF_COLORS.text,
              fontSize: headingSize,
              cellPadding: PDF_TABLE_LAYOUT.titlePadding,
            },
          },
        ],
        columns,
      ],
      body: rows.length
        ? rows
        : [[{ content: emptyMessage, colSpan: columns.length }]],
      theme: "striped",
      showHead: "everyPage",
      rowPageBreak: "avoid",
      styles: {
        font: PDF_FONT,
        fontSize: PDF_FONT_SIZES.table,
        textColor: PDF_COLORS.text,
        cellPadding: PDF_TABLE_LAYOUT.cellPadding,
        overflow: "linebreak",
        valign: "middle",
      },
      headStyles: {
        fillColor: brand,
        textColor: getContrastColor(brand),
        fontStyle: "bold",
      },
      alternateRowStyles: { fillColor: PDF_COLORS.surface },
      columnStyles,
      didParseCell(data) {
        if (data.cell.text.some((line) => ARABIC_PATTERN.test(line))) {
          data.cell.styles.font = ARABIC_FONT;
          data.cell.styles.fontStyle = "normal";
          data.cell.styles.halign = "right";
        }
      },
      willDrawPage() {
        drawPageHeader();
      },
      didDrawPage(data) {
        if (data.cursor) y = data.cursor.y;
      },
    });
    y += sectionGap;
  }

  drawPageHeader(true);
  drawLogo();
  y = PDF_LAYOUT.firstPageTop;
  writeText(report.project.name, PDF_FONT_SIZES.title, true);
  y += PDF_LAYOUT.titleGap;
  drawStatus();
  metadata("Client", report.project.client);
  metadata("Project manager", report.project.manager);
  metadata("Reporting period", report.period);
  y += sectionGap;
  heading("Executive summary");
  writeText(report.summary);
  y += sectionGap;
  drawFigures();

  const {
    milestoneDateWidth,
    milestoneStatusWidth,
    riskDescriptionWidth,
    riskImpactWidth,
  } = PDF_TABLE_LAYOUT;
  drawTable(
    "Milestones",
    ["Milestone", "Due date", "Status"],
    report.milestones.map((item) => [
      item.name,
      item.dueDateLabel,
      item.statusLabel,
    ]),
    {
      0: {
        cellWidth: contentWidth - milestoneDateWidth - milestoneStatusWidth,
      },
      1: { cellWidth: milestoneDateWidth, halign: "center" },
      2: { cellWidth: milestoneStatusWidth, halign: "center" },
    },
    "No milestones added.",
  );
  drawTable(
    "Risks",
    ["Risk", "Impact", "Mitigation"],
    report.risks.map((item) => [
      item.description,
      item.impactLabel,
      item.mitigation,
    ]),
    {
      0: { cellWidth: riskDescriptionWidth },
      1: { cellWidth: riskImpactWidth, halign: "center" },
      2: { cellWidth: contentWidth - riskDescriptionWidth - riskImpactWidth },
    },
    "No risks added.",
  );
  heading("Next steps");
  if (!report.nextSteps.length) writeText("No next steps added.");
  report.nextSteps.forEach((step, index) => {
    ensureSpace(PDF_LAYOUT.nextStepMinSpace);
    const number = `${index + 1}.`;
    setText(number, bodySize, true);
    doc.text(number, margin, y + bodySize * POINT_TO_MM);
    const indent = PDF_LAYOUT.nextStepIndent;
    writeText(
      step.description,
      bodySize,
      false,
      PDF_COLORS.text,
      margin + indent,
      contentWidth - indent,
    );
    y += paragraphGap;
  });

  const pageCount = doc.getNumberOfPages();
  const footerY = pageHeight - PDF_FOOTER.textFromBottom;
  const footerDividerY = pageHeight - PDF_FOOTER.dividerFromBottom;
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    doc.setDrawColor(PDF_COLORS.line);
    doc.line(margin, footerDividerY, pageWidth - margin, footerDividerY);
    setText("Generated", PDF_FONT_SIZES.footer, false, PDF_COLORS.muted);
    doc.text(`Generated: ${report.generatedOn}`, margin, footerY);
    doc.text(`Page ${page} of ${pageCount}`, pageWidth - margin, footerY, {
      align: "right",
    });
  }

  return doc;
}

export async function exportPdf(report: PreparedReport): Promise<void> {
  const doc = await createPdf(report);
  doc.save(`${report.fileName}.pdf`);
}
