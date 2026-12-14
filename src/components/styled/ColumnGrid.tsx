import { Grid, styled } from "@mui/material";
import { LEGACY_GRID_NON_ITEM } from "../../utils/legacyGridCompat";
import GridOut from "./GridOut";

/**
 * Lays a Grid container out as a column. The MUI v9 Grid only accepts
 * `direction="row"` or `"row-reverse"`, so the column direction is set here.
 *
 * Like the legacy (MUI v5/v6) Grid, it also lifts the width limit of the
 * container's items.
 */
const columnStyles = {
  flexDirection: "column",
  [`& > .MuiGrid-root:not(.${LEGACY_GRID_NON_ITEM})`]: { maxWidth: "none" },
} as const;

const ColumnGrid = styled(Grid)(columnStyles);

export const ColumnGridOut = styled(GridOut)(columnStyles);

export default ColumnGrid;
