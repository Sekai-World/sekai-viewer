import { Chip, Grid } from "@mui/material";
import React from "react";

type ToggleAction<T> = {
  type: "add" | "remove" | "reset";
  payload: T;
  storeName: string;
};

interface ToggleChipGroupProps<T extends string | number> {
  options: readonly T[];
  selected: T[];
  dispatch: React.Dispatch<ToggleAction<T>>;
  storeName: string;
  getKey: (option: T) => React.Key;
  getLabel: (option: T) => React.ReactNode;
  getAvatar?: (option: T) => React.ReactElement;
}

/**
 * Chips that add or remove their value from a list reducer
 * (see `createArrayReducer`), colored `primary` while selected.
 */
function ToggleChipGroup<T extends string | number>({
  options,
  selected,
  dispatch,
  storeName,
  getKey,
  getLabel,
  getAvatar,
}: ToggleChipGroupProps<T>) {
  return (
    <Grid container spacing={1}>
      {options.map((option) => {
        const isSelected = selected.includes(option);
        return (
          <Grid key={getKey(option)} item>
            <Chip
              clickable
              color={isSelected ? "primary" : "default"}
              avatar={getAvatar?.(option)}
              label={getLabel(option)}
              onClick={() => {
                dispatch({
                  type: isSelected ? "remove" : "add",
                  payload: option,
                  storeName,
                });
              }}
            />
          </Grid>
        );
      })}
    </Grid>
  );
}

export default ToggleChipGroup;
