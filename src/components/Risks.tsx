import { Button, Grid, Stack, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { useFieldArray } from "react-hook-form";
import type { Control } from "react-hook-form";
import { EMPTY_RISK, RISK_IMPACT_OPTIONS } from "../constants";
import type { ReportDraft } from "../types/report";
import { validateRequiredText } from "../utils/reportValidation";
import SectionCard from "./SectionCard";
import ReportField from "./ReportField";
import ListEntry from "./ListEntry";
import type { RequestConfirmation } from "./ConfirmationDialog";

export default function Risks({
  control,
  requestConfirmation,
}: {
  control: Control<ReportDraft>;
  requestConfirmation: RequestConfirmation;
}) {
  const { fields, append, remove } = useFieldArray({ control, name: "risks" });

  return (
    <SectionCard
      title="Risks"
      description="Identify current risks, their impact and mitigation actions."
      action={
        <Button
          type="button"
          variant="outlined"
          startIcon={<AddIcon />}
          onClick={() => append({ ...EMPTY_RISK })}
        >
          Add risk
        </Button>
      }
    >
      {fields.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          No risks added.
        </Typography>
      ) : (
        <Stack spacing={1.5}>
          {fields.map((field, index) => (
            <ListEntry
              key={field.id}
              title={`Risk ${index + 1}`}
              onRemove={() => remove(index)}
              requestConfirmation={requestConfirmation}
            >
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 9 }}>
                  <ReportField
                    control={control}
                    name={`risks.${index}.description`}
                    label="Risk description"
                    multiline
                    rows={2}
                    required
                    rules={{ validate: validateRequiredText }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 3 }}>
                  <ReportField
                    control={control}
                    name={`risks.${index}.impact`}
                    label="Impact"
                    options={RISK_IMPACT_OPTIONS}
                    required
                  />
                </Grid>
                <Grid size={12}>
                  <ReportField
                    control={control}
                    name={`risks.${index}.mitigation`}
                    label="Mitigation"
                    multiline
                    rows={2}
                    required
                    rules={{ validate: validateRequiredText }}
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
