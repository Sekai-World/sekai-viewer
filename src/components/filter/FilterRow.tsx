import { Grid, GridProps, SxProps, Theme } from "@mui/material";
import React from "react";
import TypographyCaption from "../styled/TypographyCaption";

interface FilterRowProps {
  label: React.ReactNode;
  labelMd?: GridProps["md"];
  contentMd?: GridProps["md"];
  /** Sets `alignItems="center"` on the row. */
  alignCenter?: boolean;
  /** Sets `justifyContent="space-between"` on the row. */
  spaceBetween?: boolean;
  labelSx?: SxProps<Theme>;
  /** Extra nodes rendered inside the row, after the content column. */
  after?: React.ReactNode;
  children?: React.ReactNode;
}

/**
 * One row of a filter panel: a caption column on the left and the filter
 * controls on the right.
 */
const FilterRow: React.FC<FilterRowProps> = ({
  label,
  labelMd = 1,
  contentMd = 11,
  alignCenter = true,
  spaceBetween = true,
  labelSx,
  after,
  children,
}) => (
  <Grid
    item
    container
    xs={12}
    alignItems={alignCenter ? "center" : undefined}
    justifyContent={spaceBetween ? "space-between" : undefined}
    spacing={1}
  >
    <Grid item xs={12} md={labelMd}>
      <TypographyCaption sx={labelSx}>{label}</TypographyCaption>
    </Grid>
    <Grid item xs={12} md={contentMd}>
      {children}
    </Grid>
    {after}
  </Grid>
);

export default FilterRow;
