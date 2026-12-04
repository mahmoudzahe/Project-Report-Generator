import { useState } from "react";
import type { ConfirmationRequest } from "../components/ConfirmationDialog";

interface ReportActionsOptions {
  loadSampleData: () => void;
  clearReport: () => void;
  hasReportData: () => boolean;
}

export function useReportActions({
  loadSampleData,
  clearReport,
  hasReportData,
}: ReportActionsOptions) {
  const [confirmation, setConfirmation] = useState<ConfirmationRequest | null>(
    null,
  );
  const [uploading, setUploading] = useState(false);
  const [reportVersion, setReportVersion] = useState(0);

  function confirmAction() {
    if (!confirmation) return;
    setConfirmation(null);
    confirmation.onConfirm();
  }

  function handleLoadSampleData() {
    function replaceReport() {
      loadSampleData();
      setReportVersion((version) => version + 1);
    }

    if (!hasReportData()) {
      replaceReport();
      return;
    }

    setConfirmation({
      title: "Replace current report?",
      message:
        "Loading sample data will replace all current report information and branding. This action cannot be undone.",
      confirmLabel: "Replace report",
      onConfirm: replaceReport,
    });
  }

  function handleClearReport() {
    setConfirmation({
      title: "Clear report?",
      message:
        "All report information, milestones, risks, next steps and branding will be cleared from this browser.",
      confirmLabel: "Clear report",
      onConfirm: () => {
        clearReport();
        setReportVersion((version) => version + 1);
      },
    });
  }

  function cancelAction() {
    setConfirmation(null);
  }

  return {
    confirmation,
    uploading,
    reportVersion,
    requestConfirmation: setConfirmation,
    onUploadingChange: setUploading,
    confirmAction,
    cancelAction,
    handleLoadSampleData,
    handleClearReport,
  };
}
