import { Avatar, IconButton, Tooltip, TooltipProps } from "@mui/material";
import clsx from "clsx";
import React from "react";

interface FilterIconButtonProps {
  title: TooltipProps["title"];
  alt?: string;
  src?: string;
  selected: boolean;
  onClick: () => void;
}

/** Avatar icon button with a tooltip, used as a toggle in filter panels. */
const FilterIconButton: React.FC<FilterIconButtonProps> = ({
  title,
  alt,
  src,
  selected,
  onClick,
}) => (
  <Tooltip title={title} placement="top">
    <IconButton
      size="small"
      onClick={() => onClick()}
      className={clsx({
        "icon-not-selected": !selected,
        "icon-selected": selected,
      })}
    >
      <Avatar alt={alt} src={src} sx={{ width: 32, height: 32 }} />
    </IconButton>
  </Tooltip>
);

export default FilterIconButton;
