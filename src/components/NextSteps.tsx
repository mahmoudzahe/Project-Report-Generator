import { Button, Stack, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { useFieldArray } from "react-hook-form";
import type { Control } from "react-hook-form";
import { EMPTY_NEXT_STEP } from "../constants";
import type { ReportDraft } from "../types/report";
import { validateRequiredText } from "../utils/reportValidation";
import SectionCard from "./SectionCard";
import ReportField from "./ReportField";
import ListEntry from "./ListEntry";
import type { RequestConfirmation } from "./ConfirmationDialog";

export default function NextSteps({
  control,
  requestConfirmation,
}: {
  control: Control<ReportDraft>;
  requestConfirmation: RequestConfirmation;
}) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "nextSteps",
  });

  return (
    <SectionCard
      title="Next steps"
      description="List the actions planned for the next reporting period."
      action={
        <Button
          type="button"
          variant="outlined"
          startIcon={<AddIcon />}
          onClick={() => append({ ...EMPTY_NEXT_STEP })}
        >
          Add next step
        </Button>
      }
    >
      {fields.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          No next steps added.
        </Typography>
      ) : (
        <Stack spacing={1.5}>
          {fields.map((field, index) => (
            <ListEntry
              key={field.id}
              title={`Step ${index + 1}`}
              onRemove={() => remove(index)}
              requestConfirmation={requestConfirmation}
            >
              <ReportField
                control={control}
                name={`nextSteps.${index}.description`}
                label="Action"
                multiline
                rows={2}
                required
                rules={{ validate: validateRequiredText }}
              />
            </ListEntry>
          ))}
        </Stack>
      )}
    </SectionCard>
  );
}
