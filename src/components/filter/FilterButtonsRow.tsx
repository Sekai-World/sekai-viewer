import { Button, Grid } from "@mui/material";
import { Check, RotateLeft } from "@mui/icons-material";
import React from "react";
import { useTranslation } from "react-i18next";

interface FilterButtonsRowProps {
  /** Renders an "apply" button before the reset button when set. */
  onApply?: () => void;
  onReset: () => void;
  resetDisabled: boolean;
  resetColor?: "primary" | "secondary";
  /** Extra button grid items rendered after the reset button. */
  children?: React.ReactNode;
}

/** Last row of a filter panel: optional apply button, reset button, extras. */
const FilterButtonsRow: React.FC<FilterButtonsRowProps> = ({
  onApply,
  onReset,
  resetDisabled,
  resetColor = "secondary",
  children,
}) => {
  const { t } = useTranslation();

  return (
    <Grid item container xs={12} alignItems="center" spacing={1}>
      <Grid item xs={false} md={1}></Grid>
      {onApply && (
        <Grid item>
          <Button
            variant="contained"
            color="primary"
            onClick={() => onApply()}
            startIcon={<Check />}
          >
            {t("common:apply")}
          </Button>
        </Grid>
      )}
      <Grid item>
        <Button
          variant="contained"
          color={resetColor}
          disabled={resetDisabled}
          onClick={() => onReset()}
          startIcon={<RotateLeft />}
        >
          {t("common:reset")}
        </Button>
      </Grid>
      {children}
    </Grid>
  );
};

export default FilterButtonsRow;
