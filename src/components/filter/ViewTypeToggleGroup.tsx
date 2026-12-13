import {
  ToggleButton,
  ToggleButtonGroup,
  ToggleButtonGroupProps,
} from "@mui/material";
import {
  ViewAgenda,
  ViewAgendaOutlined,
  ViewComfy,
  ViewComfyOutlined,
  GridView as ViewGrid,
  GridViewOutlined as ViewGridOutlined,
} from "@mui/icons-material";
import React from "react";

type ViewType = "grid" | "agenda" | "comfy";

const viewTypeIcons: Record<
  ViewType,
  [selected: React.ElementType, unselected: React.ElementType]
> = {
  grid: [ViewGrid, ViewGridOutlined],
  agenda: [ViewAgenda, ViewAgendaOutlined],
  comfy: [ViewComfy, ViewComfyOutlined],
};

interface ViewTypeToggleGroupProps {
  value: string;
  types: ViewType[];
  onChange: ToggleButtonGroupProps["onChange"];
}

/** Toggle group switching a list between its grid/agenda/comfy views. */
const ViewTypeToggleGroup: React.FC<ViewTypeToggleGroupProps> = ({
  value,
  types,
  onChange,
}) => (
  <ToggleButtonGroup
    value={value}
    color="primary"
    exclusive
    onChange={onChange}
  >
    {types.map((type) => {
      const [SelectedIcon, UnselectedIcon] = viewTypeIcons[type];
      return (
        <ToggleButton key={type} value={type}>
          {value === type ? <SelectedIcon /> : <UnselectedIcon />}
        </ToggleButton>
      );
    })}
  </ToggleButtonGroup>
);

export default ViewTypeToggleGroup;
