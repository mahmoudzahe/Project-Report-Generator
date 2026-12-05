import {
  Alert,
  Container,
  CssBaseline,
  Stack,
  ThemeProvider,
} from "@mui/material";
import ReportHeader from "./components/ReportHeader";
import ProjectInfo from "./components/ProjectInfo";
import ProjectStatus from "./components/ProjectStatus";
import ProgressBudget from "./components/ProgressBudget";
import Milestones from "./components/Milestones";
import Risks from "./components/Risks";
import NextSteps from "./components/NextSteps";
import Branding from "./components/Branding";
import ConfirmationDialog from "./components/ConfirmationDialog";
import { useReportForm } from "./hooks/useReportForm";
import { useReportActions } from "./hooks/useReportActions";
import { useReportExport } from "./hooks/useReportExport";
import { theme } from "./theme";

export default function App() {
  const report = useReportForm();
  const { control, getValues } = report.form;
  const actions = useReportActions(report);
  const {
    exporting,
    exportError,
    handleExportPdf,
    handleExportPptx,
    clearExportError,
  } = useReportExport(report.form);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ReportHeader
        uploading={actions.uploading}
        exporting={exporting}
        onExportPdf={handleExportPdf}
        onExportPptx={handleExportPptx}
        onClearReport={actions.handleClearReport}
        onLoadSampleData={actions.handleLoadSampleData}
      />
      <Container component="main" maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
        <Stack
          component="form"
          noValidate
          onSubmit={(event) => event.preventDefault()}
          spacing={2.5}
        >
          {exportError && (
            <Alert severity="error" onClose={clearExportError}>
              {exportError}
            </Alert>
          )}
          {report.storageError && (
            <Alert severity="warning">{report.storageError}</Alert>
          )}
          <ProjectInfo control={control} getValues={getValues} />
          <ProjectStatus control={control} />
          <ProgressBudget control={control} />
          <Milestones
            control={control}
            requestConfirmation={actions.requestConfirmation}
          />
          <Risks
            control={control}
            requestConfirmation={actions.requestConfirmation}
          />
          <NextSteps
            control={control}
            requestConfirmation={actions.requestConfirmation}
          />
          <Branding
            key={actions.reportVersion}
            control={control}
            uploading={actions.uploading}
            onUploadingChange={actions.onUploadingChange}
            requestConfirmation={actions.requestConfirmation}
          />
        </Stack>
      </Container>
      <ConfirmationDialog
        request={actions.confirmation}
        onCancel={actions.cancelAction}
        onConfirm={actions.confirmAction}
      />
    </ThemeProvider>
  );
}
