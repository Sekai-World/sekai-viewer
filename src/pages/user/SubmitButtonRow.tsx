import { Button, CircularProgress, Grid } from "@mui/material";
import React, { Fragment } from "react";

const SubmitButtonRow: React.FC<{
  label: string;
  disabled: boolean;
  isSubmitting: boolean;
  onClick: () => void;
  spacing?: number;
}> = ({ label, disabled, isSubmitting, onClick, spacing }) => (
  <Fragment>
    <input type="submit" style={{ display: "none" }} />
    <Grid container spacing={1}>
      <Grid
        container
        spacing={spacing}
        size={12}
        sx={{
          alignItems: "center",
        }}
      >
        <Grid>
          <Button
            variant="contained"
            color="primary"
            disabled={disabled}
            onClick={onClick}
          >
            {label}
          </Button>
        </Grid>
        {isSubmitting && (
          <Grid>
            <CircularProgress size={24} />
          </Grid>
        )}
      </Grid>
    </Grid>
  </Fragment>
);

export default SubmitButtonRow;
