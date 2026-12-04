import { Button, Grid, Stack, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { useFieldArray } from "react-hook-form";
import type { Control } from "react-hook-form";
import { EMPTY_MILESTONE, MILESTONE_STATUS_OPTIONS } from "../constants";
import type { ReportDraft } from "../types/report";
import { validateDate, validateRequiredText } from "../utils/reportValidation";
import SectionCard from "./SectionCard";
import ReportField from "./ReportField";
import ListEntry from "./ListEntry";
import type { RequestConfirmation } from "./ConfirmationDialog";

export default function Milestones({
  control,
  requestConfirmation,
}: {
  control: Control<ReportDraft>;
  requestConfirmation: RequestConfirmation;
}) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "milestones",
  });

  return (
    <SectionCard
      title="Milestones"
      description="Track key deliverables, their due dates and status."
      action={
        <Button
          type="button"
          variant="outlined"
          startIcon={<AddIcon />}
          onClick={() => append({ ...EMPTY_MILESTONE })}
        >
          Add milestone
        </Button>
      }
    >
      {fields.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          No milestones added.
        </Typography>
      ) : (
        <Stack spacing={1.5}>
          {fields.map((field, index) => (
            <ListEntry
              key={field.id}
              title={`Milestone ${index + 1}`}
              onRemove={() => remove(index)}
              requestConfirmation={requestConfirmation}
            >
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <ReportField
                    control={control}
                    name={`milestones.${index}.name`}
                    label="Milestone name"
                    required
                    rules={{ validate: validateRequiredText }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <ReportField
                    control={control}
                    name={`milestones.${index}.dueDate`}
                    label="Due date"
                    type="date"
                    required
                    rules={{ validate: validateDate }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <ReportField
                    control={control}
                    name={`milestones.${index}.status`}
                    label="Status"
                    options={MILESTONE_STATUS_OPTIONS}
                    required
                  />
                </Grid>
              </Grid>
            </ListEntry>
          ))}
        </Stack>
      )}
    </SectionCard>
  );
}
