import {
  Grid,
  ToggleButton,
  ToggleButtonGroup,
  ToggleButtonGroupProps,
} from "@mui/material";
import {
  GetApp,
  GetAppOutlined,
  Publish,
  PublishOutlined,
  Update,
} from "@mui/icons-material";
import React from "react";
import Pound from "~icons/mdi/pound";
import FilterToggleButton from "./FilterToggleButton";

interface SortTypeToggleGroupProps {
  value: string;
  onChange: ToggleButtonGroupProps["onChange"];
}

/** Ascending/descending icon toggle group. */
export const SortTypeToggleGroup: React.FC<SortTypeToggleGroupProps> = ({
  value,
  onChange,
}) => (
  <ToggleButtonGroup
    value={value}
    color="primary"
    exclusive
    onChange={onChange}
  >
    <ToggleButton value="asc">
      {value === "asc" ? <Publish /> : <PublishOutlined />}
    </ToggleButton>
    <ToggleButton value="desc">
      {value === "desc" ? <GetApp /> : <GetAppOutlined />}
    </ToggleButton>
  </ToggleButtonGroup>
);

interface SortToggleBarProps {
  sortType: "asc" | "desc";
  /** Called with the new order; falls back to "asc" when deselected. */
  onSortTypeChange: (sortType: "asc" | "desc") => void;
  sortBy: "id" | "startAt";
  /** Called with the new key; falls back to "id" when deselected. */
  onSortByChange: (sortBy: "id" | "startAt") => void;
  /** Style of the grid holding the two sort toggle groups. */
  sortGroupStyle?: React.CSSProperties;
  filterOpened: boolean;
  onFilterToggle: () => void;
  filterBadgeInvisible: boolean;
}

/**
 * Bar above a list: sort order and "id / start time" toggles on the left,
 * the filter panel toggle on the right.
 */
const SortToggleBar: React.FC<SortToggleBarProps> = ({
  sortType,
  onSortTypeChange,
  sortBy,
  onSortByChange,
  sortGroupStyle,
  filterOpened,
  onFilterToggle,
  filterBadgeInvisible,
}) => (
  <Grid
    container
    sx={{
      justifyContent: "space-between",
    }}
  >
    <Grid>
      <Grid container spacing={1} style={sortGroupStyle}>
        <Grid>
          <SortTypeToggleGroup
            value={sortType}
            onChange={(_, sort: "asc" | "desc" | null) => {
              onSortTypeChange(sort || "asc");
            }}
          />
        </Grid>
        <Grid>
          <ToggleButtonGroup
            size="medium"
            value={sortBy}
            color="primary"
            exclusive
            onChange={(_, sort: "id" | "startAt" | null) => {
              onSortByChange(sort || "id");
            }}
          >
            <ToggleButton value="id">
              <Pound />
            </ToggleButton>
            <ToggleButton value="startAt">
              <Update />
            </ToggleButton>
          </ToggleButtonGroup>
        </Grid>
      </Grid>
    </Grid>
    <Grid>
      <FilterToggleButton
        badgeInvisible={filterBadgeInvisible}
        selected={filterOpened}
        onClick={onFilterToggle}
      />
    </Grid>
  </Grid>
);

export default SortToggleBar;
