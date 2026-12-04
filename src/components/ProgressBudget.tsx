import { Grid } from "@mui/material";
import type { Control } from "react-hook-form";
import {
  MAX_PROGRESS,
  MIN_BUDGET,
  MIN_PROGRESS,
  REPORT_CURRENCY,
} from "../constants";
import type { ReportDraft } from "../types/report";
import { validateBudget, validateProgress } from "../utils/reportValidation";
import SectionCard from "./SectionCard";
import ReportField from "./ReportField";

export default function ProgressBudget({
  control,
}: {
  control: Control<ReportDraft>;
}) {
  return (
    <SectionCard
      title="Progress and budget"
      description="Record the current completion and financial figures."
    >
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <ReportField
            control={control}
            name="progress"
            label="Completion (%)"
            type="number"
            min={MIN_PROGRESS}
            max={MAX_PROGRESS}
            step="any"
            required
            rules={{ validate: validateProgress }}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <ReportField
            control={control}
            name="budget.planned"
            label={`Planned budget (${REPORT_CURRENCY})`}
            type="number"
            min={MIN_BUDGET}
            step="0.01"
            required
            rules={{ validate: validateBudget }}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <ReportField
            control={control}
            name="budget.spent"
            label={`Spent so far (${REPORT_CURRENCY})`}
            type="number"
            min={MIN_BUDGET}
            step="0.01"
            required
            rules={{ validate: validateBudget }}
          />
        </Grid>
      </Grid>
    </SectionCard>
  );
}
