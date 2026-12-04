import { Grid } from "@mui/material";
import type { Control, UseFormGetValues } from "react-hook-form";
import type { ReportDraft } from "../types/report";
import {
  validateDate,
  validatePeriodEnd,
  validateRequiredText,
} from "../utils/reportValidation";
import SectionCard from "./SectionCard";
import ReportField from "./ReportField";

interface ProjectInfoProps {
  control: Control<ReportDraft>;
  getValues: UseFormGetValues<ReportDraft>;
}

export default function ProjectInfo({ control, getValues }: ProjectInfoProps) {
  return (
    <SectionCard
      title="Project information"
      description="Identify the project, client and reporting period."
    >
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <ReportField
            control={control}
            name="project.name"
            label="Project name"
            required
            rules={{ validate: validateRequiredText }}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <ReportField
            control={control}
            name="project.client"
            label="Client"
            required
            rules={{ validate: validateRequiredText }}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <ReportField
            control={control}
            name="project.manager"
            label="Project manager"
            required
            rules={{ validate: validateRequiredText }}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 3 }}>
          <ReportField
            control={control}
            name="project.periodStart"
            label="Period start"
            type="date"
            required
            rules={{ validate: validateDate, deps: "project.periodEnd" }}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 3 }}>
          <ReportField
            control={control}
            name="project.periodEnd"
            label="Period end"
            type="date"
            required
            rules={{
              validate: (value) =>
                validatePeriodEnd(value, getValues("project.periodStart")),
            }}
          />
        </Grid>
      </Grid>
    </SectionCard>
  );
}
