import {
  Button,
  CircularProgress,
  Container,
  Stack,
  Typography,
} from "@mui/material";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import SlideshowOutlinedIcon from "@mui/icons-material/SlideshowOutlined";
import { EditorHeader } from "./StyledComponents";
import type { ExportFormat } from "../hooks/useReportExport";

interface ReportHeaderProps {
  uploading: boolean;
  exporting: ExportFormat | null;
  onExportPdf: () => void;
  onExportPptx: () => void;
  onClearReport: () => void;
  onLoadSampleData: () => void;
}

export default function ReportHeader({
  uploading,
  exporting,
  onExportPdf,
  onExportPptx,
  onClearReport,
  onLoadSampleData,
}: ReportHeaderProps) {
  return (
    <EditorHeader>
      <Container maxWidth="lg">
        <Stack spacing={2}>
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: "center", color: "primary.main" }}
          >
            <DescriptionOutlinedIcon />
            <Typography variant="subtitle2">
              Project Report Generator
            </Typography>
          </Stack>
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={2}
            sx={{
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", md: "center" },
            }}
          >
            <Stack spacing={0.75}>
              <Typography variant="h4" component="h1">
                Project status report
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Enter project information once to prepare your client report and
                status meeting deck.
              </Typography>
            </Stack>
            <Stack
              direction="row"
              spacing={1}
              useFlexGap
              sx={{ flexWrap: "wrap" }}
            >
              <Button
                type="button"
                variant="outlined"
                color="error"
                disabled={uploading || exporting !== null}
                onClick={onClearReport}
              >
                Clear report
              </Button>
              <Button
                type="button"
                variant="outlined"
                disabled={uploading || exporting !== null}
                onClick={onLoadSampleData}
              >
                Load sample data
              </Button>
              <Button
                type="button"
                variant="contained"
                startIcon={
                  exporting === "pdf" ? (
                    <CircularProgress size={18} color="inherit" />
                  ) : (
                    <PictureAsPdfOutlinedIcon />
                  )
                }
                disabled={uploading || exporting !== null}
                onClick={onExportPdf}
              >
                {exporting === "pdf" ? "Exporting PDF..." : "Export PDF"}
              </Button>
              <Button
                type="button"
                variant="contained"
                startIcon={
                  exporting === "pptx" ? (
                    <CircularProgress size={18} color="inherit" />
                  ) : (
                    <SlideshowOutlinedIcon />
                  )
                }
                disabled={uploading || exporting !== null}
                onClick={onExportPptx}
              >
                {exporting === "pptx"
                  ? "Exporting PowerPoint..."
                  : "Export PowerPoint"}
              </Button>
            </Stack>
          </Stack>
        </Stack>
      </Container>
    </EditorHeader>
  );
}
