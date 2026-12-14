import type { DataGridProps, GridRowSelectionModel } from "@mui/x-data-grid";
import type React from "react";
import { useCallback, useMemo, useRef, useState } from "react";

type SelectionChangeHandler = NonNullable<
  DataGridProps["onRowSelectionModelChange"]
>;

/**
 * Keeps the MUI X v7 behaviour of clicking a row of a single-selection
 * DataGrid: a plain click on the selected row keeps it selected. Since MUI X
 * v8 that click deselects the row. Ctrl/Cmd-click and the keyboard still
 * toggle the row, as they did in v7.
 *
 * Spread the returned props onto the DataGrid. They include `slotProps.root`,
 * so the grid must not set its own `slotProps`.
 */
export function useStickyRowSelection(onChange?: SelectionChangeHandler) {
  const [rowSelectionModel, setRowSelectionModel] =
    useState<GridRowSelectionModel>(() => ({
      type: "include",
      ids: new Set(),
    }));
  // Whether the last input on the grid was a plain (unmodified) click. The
  // grid reports a selection change after its click handler has run.
  const plainClick = useRef(false);

  const onRowSelectionModelChange = useCallback<SelectionChangeHandler>(
    (model, details) => {
      if (
        plainClick.current &&
        details.reason === "singleRowSelection" &&
        model.type === "include" &&
        model.ids.size === 0
      ) {
        return;
      }
      setRowSelectionModel(model);
      onChange?.(model, details);
    },
    [onChange]
  );

  const slotProps = useMemo(
    () => ({
      root: {
        onClickCapture: (event: React.MouseEvent) => {
          plainClick.current = !(event.ctrlKey || event.metaKey);
        },
        onKeyDownCapture: () => {
          plainClick.current = false;
        },
      },
    }),
    []
  );

  return { rowSelectionModel, onRowSelectionModelChange, slotProps };
}
