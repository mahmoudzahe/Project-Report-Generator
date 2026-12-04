import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { createEmptyReport, createSampleReport } from "../data/sampleData";
import type { ReportDraft } from "../types/report";
import { loadReport, saveReport } from "../utils/reportStorage";

export function useReportForm() {
  const [initial] = useState(loadReport);
  const [storageError, setStorageError] = useState(initial.error);
  const form = useForm<ReportDraft>({
    defaultValues: initial.draft,
    mode: "onTouched",
    reValidateMode: "onChange",
  });
  const { subscribe, reset, trigger, getValues } = form;

  useEffect(() => {
    return subscribe({
      formState: { values: true },
      callback: ({ values }) => {
        setStorageError(saveReport(values));
      },
    });
  }, [subscribe]);

  function loadSampleData() {
    const sample = createSampleReport();
    reset(sample);
    void trigger();
  }

  function clearReport() {
    reset(createEmptyReport());
  }

  function hasReportData(): boolean {
    const report = getValues();
    const empty = createEmptyReport();

    return (
      Object.values(report.project).some((value) => value !== "") ||
      report.overallStatus !== empty.overallStatus ||
      report.summary !== "" ||
      report.progress !== null ||
      report.budget.planned !== null ||
      report.budget.spent !== null ||
      report.milestones.length > 0 ||
      report.risks.length > 0 ||
      report.nextSteps.length > 0 ||
      report.branding.logo !== "" ||
      report.branding.primaryColor.toUpperCase() !==
        empty.branding.primaryColor.toUpperCase()
    );
  }

  return { form, storageError, loadSampleData, clearReport, hasReportData };
}
