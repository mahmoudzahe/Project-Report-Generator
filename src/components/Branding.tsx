import { useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { Button, Grid, Stack, TextField, Typography } from "@mui/material";
import UploadFileOutlinedIcon from "@mui/icons-material/UploadFileOutlined";
import { useController } from "react-hook-form";
import type { Control } from "react-hook-form";
import {
  DEFAULT_PRIMARY_COLOR,
  HEX_COLOR_PATTERN,
  LOGO_MIME_TYPES,
} from "../constants";
import type { ReportDraft } from "../types/report";
import { prepareLogo } from "../utils/logo";
import { validatePrimaryColor } from "../utils/reportValidation";
import SectionCard from "./SectionCard";
import { ColorPicker, LogoPreview } from "./StyledComponents";
import type { RequestConfirmation } from "./ConfirmationDialog";

interface BrandingProps {
  control: Control<ReportDraft>;
  uploading: boolean;
  onUploadingChange: (uploading: boolean) => void;
  requestConfirmation: RequestConfirmation;
}

export default function Branding({
  control,
  uploading,
  onUploadingChange,
  requestConfirmation,
}: BrandingProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState("");
  const { field: logo, fieldState: logoState } = useController({
    control,
    name: "branding.logo",
    rules: { required: "Upload a company logo." },
  });
  const { field: color, fieldState: colorState } = useController({
    control,
    name: "branding.primaryColor",
    rules: { validate: validatePrimaryColor },
  });

  async function uploadLogo(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    onUploadingChange(true);
    setUploadError("");
    try {
      logo.onChange(await prepareLogo(file));
      logo.onBlur();
    } catch (error) {
      setUploadError(
        error instanceof Error ? error.message : "Could not upload the logo.",
      );
    } finally {
      onUploadingChange(false);
    }
  }

  function removeLogo() {
    requestConfirmation({
      title: "Remove company logo?",
      message:
        "Are you sure you want to remove the company logo from this report?",
      confirmLabel: "Remove",
      onConfirm: () => {
        logo.onChange("");
        logo.onBlur();
        setUploadError("");
      },
    });
  }

  return (
    <SectionCard
      title="Branding"
      description="Set the logo and primary color used in both exported documents."
    >
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Stack spacing={1.5}>
            <Typography variant="subtitle2">Company logo *</Typography>
            <LogoPreview>
              {logo.value ? (
                <img src={logo.value} alt="Company logo" />
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No logo selected
                </Typography>
              )}
            </LogoPreview>
            <Stack
              direction="row"
              spacing={1}
              sx={{ flexWrap: "wrap", alignItems: "center" }}
              useFlexGap
            >
              <input
                ref={inputRef}
                type="file"
                accept={LOGO_MIME_TYPES.join(",")}
                onChange={uploadLogo}
                hidden
              />
              <Button
                type="button"
                variant="outlined"
                startIcon={<UploadFileOutlinedIcon />}
                disabled={uploading}
                onClick={() => inputRef.current?.click()}
              >
                {uploading ? "Processing logo..." : "Choose logo"}
              </Button>
              {logo.value && (
                <Button
                  type="button"
                  color="error"
                  disabled={uploading}
                  onClick={removeLogo}
                >
                  Remove
                </Button>
              )}
            </Stack>
            <Typography
              variant="caption"
              color={
                uploadError || logoState.error ? "error" : "text.secondary"
              }
              role={uploadError || logoState.error ? "alert" : undefined}
            >
              {uploadError ||
                logoState.error?.message ||
                "PNG or JPEG (max. 10 MB)"}
            </Typography>
          </Stack>
        </Grid>
        <Grid size={{ xs: 12, md: 5 }}>
          <Stack spacing={1.5}>
            <Typography variant="subtitle2">Primary color *</Typography>
            <Stack
              direction="row"
              spacing={1.5}
              sx={{ alignItems: "flex-start" }}
            >
              <ColorPicker
                type="color"
                aria-label="Choose primary color"
                value={
                  HEX_COLOR_PATTERN.test(color.value)
                    ? color.value
                    : DEFAULT_PRIMARY_COLOR
                }
                onChange={(event) => color.onChange(event.target.value)}
                onBlur={color.onBlur}
              />
              <TextField
                name={color.name}
                inputRef={color.ref}
                label="Hex color"
                value={color.value}
                onChange={color.onChange}
                onBlur={color.onBlur}
                required
                error={Boolean(colorState.error)}
                helperText={
                  colorState.error?.message ??
                  "Enter a HEX color."
                }
              />
            </Stack>
          </Stack>
        </Grid>
      </Grid>
    </SectionCard>
  );
}
