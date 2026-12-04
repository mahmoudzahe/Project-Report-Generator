import { Grid } from "@mui/material";
import type { Control } from "react-hook-form";
import { OVERALL_STATUS_OPTIONS } from "../constants";
import type { ReportDraft } from "../types/report";
import { validateRequiredText } from "../utils/reportValidation";
import SectionCard from "./SectionCard";
import ReportField from "./ReportField";

export default function ProjectStatus({
  control,
}: {
  control: Control<ReportDraft>;
}) {
  return (
    <SectionCard
      title="Overall status"
      description="Summarize the current health of the project."
    >
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <ReportField
            control={control}
            name="overallStatus"
            label="Project status"
            options={OVERALL_STATUS_OPTIONS}
            required
          />
        </Grid>
        <Grid size={12}>
          <ReportField
            control={control}
            name="summary"
            label="Executive summary"
            multiline
            rows={4}
            required
            rules={{ validate: validateRequiredText }}
          />
        </Grid>
      </Grid>
    </SectionCard>
  );
}
