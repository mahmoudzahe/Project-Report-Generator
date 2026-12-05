import { useRef, useState } from "react";
import type { UseFormReturn } from "react-hook-form";
import type { ReportDraft } from "../types/report";
import { prepareReport } from "../utils/prepareReport";

export function useReportExport(form: UseFormReturn<ReportDraft>) {
  const exportingRef = useRef(false);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");

  async function handleExportPdf() {
    if (exportingRef.current) return;
    exportingRef.current = true;
    setExporting(true);
    setExportError("");
    try {
      await form.handleSubmit(
        async (draft) => {
          const report = prepareReport(draft);
          const { exportPdf } = await import("../generators/pdfGenerator");
          await exportPdf(report);
        },
        () => {
          setExportError("Complete the required fields before exporting.");
        },
      )();
    } catch (error) {
      setExportError(
        error instanceof Error
          ? `Could not export PDF. ${error.message}`
          : "Could not export PDF. Please try again.",
      );
    } finally {
      exportingRef.current = false;
      setExporting(false);
    }
  }

  return {
    exporting,
    exportError,
    handleExportPdf,
    clearExportError: () => setExportError(""),
  };
}
