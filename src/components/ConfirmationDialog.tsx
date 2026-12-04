import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";

export interface ConfirmationRequest {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
}

export type RequestConfirmation = (request: ConfirmationRequest) => void;

interface ConfirmationDialogProps {
  request: ConfirmationRequest | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ConfirmationDialog({
  request,
  onCancel,
  onConfirm,
}: ConfirmationDialogProps) {
  return (
    <Dialog
      open={request !== null}
      onClose={onCancel}
      maxWidth="xs"
      fullWidth
      aria-labelledby="confirmation-title"
      aria-describedby="confirmation-message"
    >
      <DialogTitle id="confirmation-title">{request?.title}</DialogTitle>
      <DialogContent>
        <DialogContentText id="confirmation-message">
          {request?.message}
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button type="button" onClick={onCancel} autoFocus>
          Cancel
        </Button>
        <Button
          type="button"
          variant="contained"
          color="error"
          onClick={onConfirm}
        >
          {request?.confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
