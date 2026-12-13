import { Badge, ToggleButton } from "@mui/material";
import {
  Sort,
  SortOutlined,
  FilterAlt as Filter,
  FilterAltOutlined as FilterOutline,
} from "@mui/icons-material";
import React from "react";

interface FilterToggleButtonProps {
  selected: boolean;
  onClick: () => void;
  /** Also show the sort icon next to the filter icon. */
  showSortIcon?: boolean;
  /** Wrap the button in a dot `Badge`. */
  withBadge?: boolean;
  badgeInvisible?: boolean;
}

/** Toggle button that opens and closes a filter panel. */
const FilterToggleButton: React.FC<FilterToggleButtonProps> = ({
  selected,
  onClick,
  showSortIcon = false,
  withBadge = true,
  badgeInvisible,
}) => {
  const button = (
    <ToggleButton
      value=""
      color="primary"
      selected={selected}
      onClick={() => onClick()}
    >
      {selected ? <Filter /> : <FilterOutline />}
      {showSortIcon && (selected ? <Sort /> : <SortOutlined />)}
    </ToggleButton>
  );

  return withBadge ? (
    <Badge color="secondary" variant="dot" invisible={badgeInvisible}>
      {button}
    </Badge>
  ) : (
    button
  );
};

export default FilterToggleButton;
