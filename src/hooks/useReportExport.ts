import { useRef, useState } from "react";
import type { UseFormReturn } from "react-hook-form";
import type { ReportDraft } from "../types/report";
import { prepareReport } from "../utils/prepareReport";

export type ExportFormat = "pdf" | "pptx";

export function useReportExport(form: UseFormReturn<ReportDraft>) {
  const exportingRef = useRef(false);
  const [exporting, setExporting] = useState<ExportFormat | null>(null);
  const [exportError, setExportError] = useState("");

  async function handleExport(format: ExportFormat) {
    if (exportingRef.current) return;
    exportingRef.current = true;
    setExporting(format);
    setExportError("");
    try {
      await form.handleSubmit(
        async (draft) => {
          const report = prepareReport(draft);
          if (format === "pdf") {
            const { exportPdf } = await import("../generators/pdfGenerator");
            await exportPdf(report);
          } else {
            const { exportPptx } = await import("../generators/pptxGenerator");
            await exportPptx(report);
          }
        },
        () => {
          setExportError("Complete the required fields before exporting.");
        },
      )();
    } catch (error) {
      const formatLabel = format === "pdf" ? "PDF" : "PowerPoint";
      setExportError(
        error instanceof Error
          ? `Could not export ${formatLabel}. ${error.message}`
          : `Could not export ${formatLabel}. Please try again.`,
      );
    } finally {
      exportingRef.current = false;
      setExporting(null);
    }
  }

  return {
    exporting,
    exportError,
    handleExportPdf: () => handleExport("pdf"),
    handleExportPptx: () => handleExport("pptx"),
    clearExportError: () => setExportError(""),
  };
}
