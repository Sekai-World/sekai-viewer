import { FormControl, Grid, MenuItem, Select } from "@mui/material";
import React from "react";
import { useTranslation } from "react-i18next";

export interface SortByOption {
  value: string;
  label: React.ReactNode;
  disabled?: boolean;
}

interface SortSelectsProps {
  sortType: string;
  onSortTypeChange: (sortType: string) => void;
  sortBy: string;
  onSortByChange: (sortBy: string) => void;
  sortByOptions: SortByOption[];
  /** `size` of the wrapping `FormControl`s; omitted when undefined. */
  size?: "small" | "medium";
}

/** Ascending/descending select followed by a "sort by" select. */
const SortSelects: React.FC<SortSelectsProps> = ({
  sortType,
  onSortTypeChange,
  sortBy,
  onSortByChange,
  sortByOptions,
  size,
}) => {
  const { t } = useTranslation();

  return (
    <Grid container spacing={1}>
      <Grid item>
        <FormControl size={size}>
          <Select
            value={sortType}
            onChange={(e) => {
              onSortTypeChange(e.target.value as string);
            }}
            style={{ minWidth: "100px" }}
          >
            <MenuItem value="asc">{t("filter:sort.ascending")}</MenuItem>
            <MenuItem value="desc">{t("filter:sort.descending")}</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      <Grid item>
        <FormControl size={size}>
          <Select
            value={sortBy}
            onChange={(e) => {
              onSortByChange(e.target.value as string);
            }}
            style={{ minWidth: "100px" }}
          >
            {sortByOptions.map((option) => (
              <MenuItem
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>
    </Grid>
  );
};

export default SortSelects;
