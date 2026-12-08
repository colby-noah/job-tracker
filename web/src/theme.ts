import { createTheme } from '@mui/material';
import { green, grey } from '@mui/material/colors';

export const theme = createTheme({
  colorSchemes: {
    light: {
      palette: {
        primary: { main: green[800] },
        background: { default: grey[200] },
      },
    },
    dark: {
      palette: {
        primary: { main: green.A400 },
        background: { default: grey[900], paper: grey[800] },
      },
    },
  },
  shape: {
    borderRadius: 8,
  },
});
