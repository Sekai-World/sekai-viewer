import { Typography, TypographyProps } from "@mui/material";
import React from "react";

const TypographyHeader = ({
  variant,
  fontWeight,
  ...props
}: TypographyProps & { fontWeight?: React.CSSProperties["fontWeight"] }) => {
  return (
    <Typography
      variant={variant || "h6"}
      {...props}
      sx={[
        {
          fontWeight: fontWeight || "bold",
        },
        ...(Array.isArray(props.sx) ? props.sx : [props.sx]),
      ]}
    />
  );
};

export default TypographyHeader;
