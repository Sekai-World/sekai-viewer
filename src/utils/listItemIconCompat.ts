import type { Components, Theme } from "@mui/material/styles";

/** MUI v9 narrowed the default `ListItemIcon` min width from 56px to 36px. */
export const listItemIconCompat: Components<Theme>["MuiListItemIcon"] = {
  styleOverrides: { root: { minWidth: 56 } },
};
