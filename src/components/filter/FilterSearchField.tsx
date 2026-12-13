import { FormControl, TextField } from "@mui/material";
import React from "react";

interface FilterSearchFieldProps {
  value: string;
  onChange: (value: string) => void;
}

/** Small free-text search field for a filter row. */
const FilterSearchField: React.FC<FilterSearchFieldProps> = ({
  value,
  onChange,
}) => (
  <FormControl size="small">
    <TextField
      size="small"
      fullWidth
      value={value}
      onChange={(e) => onChange(e.target.value)}
      sx={{ minWidth: "200px" }}
    />
  </FormControl>
);

export default FilterSearchField;
