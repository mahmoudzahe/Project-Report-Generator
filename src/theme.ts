import { createTheme } from "@mui/material/styles";
import { DEFAULT_PRIMARY_COLOR } from "./constants";

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: DEFAULT_PRIMARY_COLOR },
    background: { default: "#F4F6F8", paper: "#FFFFFF" },
    text: { primary: "#182B39", secondary: "#506476" },
    divider: "#DFE6EB",
    success: { main: "#23724C" },
    warning: { main: "#946200" },
    error: { main: "#B42318" },
  },
  typography: {
    fontFamily: "Arial, sans-serif",
    h4: { fontWeight: 700, letterSpacing: "-0.025em" },
    h6: { fontWeight: 700 },
    subtitle2: { fontWeight: 600 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiTextField: { defaultProps: { fullWidth: true, size: "small" } },
    MuiPaper: { styleOverrides: { outlined: { backgroundImage: "none" } } },
  },
});
