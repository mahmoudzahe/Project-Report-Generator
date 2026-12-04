import type { ReactNode } from "react";
import { IconButton, Stack, Typography } from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlineOutlined";
import { ListEntrySurface } from "./StyledComponents";
import type { RequestConfirmation } from "./ConfirmationDialog";

interface ListEntryProps {
  title: string;
  onRemove: () => void;
  requestConfirmation: RequestConfirmation;
  children: ReactNode;
}

export default function ListEntry({
  title,
  onRemove,
  requestConfirmation,
  children,
}: ListEntryProps) {
  function handleRemove() {
    requestConfirmation({
      title: `Delete ${title.toLowerCase()}?`,
      message: `Are you sure you want to delete ${title.toLowerCase()}?`,
      confirmLabel: "Delete",
      onConfirm: onRemove,
    });
  }

  return (
    <ListEntrySurface spacing={1.5}>
      <Stack
        direction="row"
        sx={{ alignItems: "center", justifyContent: "space-between" }}
      >
        <Typography variant="subtitle2">{title}</Typography>
        <IconButton
          type="button"
          size="small"
          aria-label={`Remove ${title.toLowerCase()}`}
          color="error"
          onClick={handleRemove}
        >
          <DeleteOutlineIcon fontSize="small" />
        </IconButton>
      </Stack>
      {children}
    </ListEntrySurface>
  );
}
