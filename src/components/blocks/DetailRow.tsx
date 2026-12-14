import { Grid, Typography } from "@mui/material";
import React from "react";

interface DetailRowProps {
  label: React.ReactNode;
  /** Puts the label in a Grid item of this size. */
  labelSize?: number;
  children?: React.ReactNode;
}

/**
 * One row of a detail page: a bold label on the left and the value, given as
 * children, after it.
 */
const DetailRow: React.FC<DetailRowProps> = ({
  label,
  labelSize,
  children,
}) => {
  const labelText = (
    <Typography variant="subtitle1" style={{ fontWeight: 600 }}>
      {label}
    </Typography>
  );
  return (
    <Grid
      container
      direction="row"
      wrap="nowrap"
      sx={{
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      {labelSize === undefined ? (
        labelText
      ) : (
        <Grid size={labelSize}>{labelText}</Grid>
      )}
      {children}
    </Grid>
  );
};

export default DetailRow;
