import { Box, Paper, Stack } from "@mui/material";
import { styled } from "@mui/material/styles";

export const EditorHeader = styled("header")(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
  borderBottom: `1px solid ${theme.palette.divider}`,
  paddingBlock: theme.spacing(3),
}));

export const EditorSection = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2.5),
  [theme.breakpoints.up("sm")]: {
    padding: theme.spacing(3),
  },
}));

export const ListEntrySurface = styled(Stack)(({ theme }) => ({
  padding: theme.spacing(2),
  backgroundColor: theme.palette.background.default,
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: theme.shape.borderRadius,
  minWidth: 0,
}));

export const LogoPreview = styled(Box)(({ theme }) => ({
  display: "grid",
  placeItems: "center",
  minHeight: 120,
  padding: theme.spacing(2),
  border: `1px dashed ${theme.palette.divider}`,
  borderRadius: theme.shape.borderRadius,
  backgroundColor: theme.palette.background.paper,
  "& img": {
    display: "block",
    maxWidth: "100%",
    maxHeight: 88,
    objectFit: "contain",
  },
}));

export const ColorPicker = styled("input")(({ theme }) => ({
  width: 48,
  height: 40,
  flexShrink: 0,
  padding: theme.spacing(0.5),
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: theme.shape.borderRadius,
  backgroundColor: theme.palette.background.paper,
  cursor: "pointer",
}));
