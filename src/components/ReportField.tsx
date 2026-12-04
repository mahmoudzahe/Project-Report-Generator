import { MenuItem, TextField } from "@mui/material";
import { Controller } from "react-hook-form";
import type {
  Control,
  FieldPathByValue,
  UseControllerProps,
} from "react-hook-form";
import type { ReportDraft } from "../types/report";

type ReportFieldName = FieldPathByValue<ReportDraft, string | number | null>;

interface ReportFieldProps<TName extends ReportFieldName> {
  control: Control<ReportDraft>;
  name: TName;
  label: string;
  type?: "text" | "number" | "date";
  options?: readonly { value: string; label: string }[];
  rules?: UseControllerProps<ReportDraft, TName>["rules"];
  multiline?: boolean;
  rows?: number;
  required?: boolean;
  min?: number | string;
  max?: number;
  step?: number | string;
  helperText?: string;
}

export default function ReportField<TName extends ReportFieldName>({
  control,
  name,
  label,
  type = "text",
  options,
  rules,
  multiline,
  rows,
  required,
  min,
  max,
  step,
  helperText,
}: ReportFieldProps<TName>) {
  return (
    <Controller
      control={control}
      name={name}
      rules={rules}
      render={({ field, fieldState }) => (
        <TextField
          name={field.name}
          inputRef={field.ref}
          label={label}
          type={options ? undefined : type}
          value={field.value ?? ""}
          onBlur={field.onBlur}
          onChange={(event) => {
            const value = event.target.value;
            field.onChange(
              type === "number" ? (value === "" ? null : Number(value)) : value,
            );
          }}
          select={Boolean(options)}
          multiline={multiline}
          rows={rows}
          required={required}
          error={Boolean(fieldState.error)}
          helperText={fieldState.error?.message ?? helperText}
          slotProps={{
            inputLabel: type === "date" ? { shrink: true } : undefined,
            htmlInput: {
              min,
              max,
              step,
              dir: options || type !== "text" ? undefined : "auto",
            },
          }}
        >
          {options?.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </TextField>
      )}
    />
  );
}
