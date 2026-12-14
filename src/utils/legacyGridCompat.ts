import type { GridProps } from "@mui/material/Grid";
import type { Components, Theme } from "@mui/material/styles";
import { handleBreakpoints } from "@mui/system";

// At runtime the Grid parses `size` into a breakpoint object, `{}` when unset.
const hasSize = (size: unknown) =>
  typeof size === "object" && size !== null
    ? Object.keys(size).length > 0
    : size !== undefined;

const hasSpacing = (spacing: unknown) =>
  spacing !== undefined && spacing !== null && spacing !== 0;

/**
 * Marks a Grid that the legacy Grid did not treat as an item: a container
 * without `item`. Its spaced parent container does not pad it.
 */
export const LEGACY_GRID_NON_ITEM = "LegacyGrid-nonItem";

// The legacy Grid styled the `item` children of a container.
const itemChild = `& > .MuiGrid-root:not(.${LEGACY_GRID_NON_ITEM})`;

type SpacingOwnerState = Pick<
  GridProps,
  "container" | "rowSpacing" | "columnSpacing" | "size"
>;

/**
 * The spacing styles of the legacy Grid: negative container margins, a
 * container widened by one spacing step and padding on the item children.
 */
const legacySpacingStyles = (theme: Theme, ownerState: SpacingOwnerState) => {
  const child = itemChild;
  const rowStyles = hasSpacing(ownerState.rowSpacing)
    ? handleBreakpoints(
        { theme },
        ownerState.rowSpacing,
        (value: Parameters<Theme["spacing"]>[0]) => {
          const spacing = theme.spacing(value);
          return spacing === "0px"
            ? { marginTop: 0, [child]: { paddingTop: 0 } }
            : {
                marginTop: `calc(-1 * ${spacing})`,
                [child]: { paddingTop: spacing },
              };
        }
      )
    : {};
  // A sized container gets its width from `size`, as the legacy Grid's
  // `max-width` capped it.
  const widen = !hasSize(ownerState.size);
  const columnStyles = hasSpacing(ownerState.columnSpacing)
    ? handleBreakpoints(
        { theme },
        ownerState.columnSpacing,
        (value: Parameters<Theme["spacing"]>[0]) => {
          const spacing = theme.spacing(value);
          return spacing === "0px"
            ? {
                ...(widen && { width: "100%" }),
                marginLeft: 0,
                [child]: { paddingLeft: 0 },
              }
            : {
                ...(widen && { width: `calc(100% + ${spacing})` }),
                marginLeft: `calc(-1 * ${spacing})`,
                [child]: { paddingLeft: spacing },
              };
        }
      )
    : {};
  // A legacy sized container with column spacing was one spacing step wider
  // than its size.
  const { columnSpacing } = ownerState;
  const sizeStyles =
    !widen &&
    (typeof columnSpacing === "number" || typeof columnSpacing === "string") &&
    hasSpacing(columnSpacing)
      ? handleBreakpoints({ theme }, ownerState.size, (size: unknown) => {
          const spacing = theme.spacing(columnSpacing);
          if (typeof size === "number")
            return {
              width: `calc(100% + ${spacing})`,
              maxWidth: `calc(100% * ${size} / var(--Grid-parent-columns) + ${spacing})`,
            };
          return size === "auto"
            ? { width: "auto", maxWidth: "none" }
            : { maxWidth: "100%" };
        })
      : {};
  return [rowStyles, columnStyles, sizeStyles];
};

/**
 * Keeps the layout of the legacy (MUI v5/v6) Grid after the move to the
 * v7 Grid, whose geometry differs in ways this codebase relies on:
 *
 * - A legacy container was always `width: 100%`. A v7 container without
 *   `size` is a content-sized flex item when its parent is a flex container,
 *   so rows that should wrap onto their own line would sit side by side.
 * - A legacy container without `spacing` had no gaps. A nested v7 container
 *   without `spacing`/`rowSpacing`/`columnSpacing` inherits its parent's.
 * - A legacy item kept `min-width: auto`, so it never shrank below its
 *   content.
 * - The legacy Grid spaced items with negative container margins and item
 *   padding, where v7 uses `gap`. The difference shows wherever a container
 *   holds children that are not Grids (they sat one spacing step up and to the
 *   left), has a width limit (it counted the item padding), or sits at the top
 *   of a block without padding (its negative margin collapsed through it).
 *
 * So the v7 gaps are turned off and the legacy spacing styles are applied
 * instead.
 */
export const legacyGridCompat: Components<Theme>["MuiGrid"] = {
  variants: [
    {
      // The v7 Grid sets `min-width: 0`, which lets an item shrink below its
      // content; the legacy Grid only did so with `zeroMinWidth`.
      props: {},
      style: { minWidth: "auto" },
    },
    {
      props: ({ ownerState }) =>
        !!ownerState.container && !hasSize(ownerState.size),
      style: { width: "100%" },
    },
    {
      props: ({ ownerState }) => !!ownerState.container,
      style: {
        "--Grid-rowSpacing": "0px",
        "--Grid-columnSpacing": "0px",
        "> *": {
          "--Grid-parent-rowSpacing": "0px",
          "--Grid-parent-columnSpacing": "0px",
        },
      },
    },
    {
      // The legacy Grid lifted the width limit of the items of a column.
      props: ({ ownerState }) =>
        !!ownerState.container &&
        typeof ownerState.direction === "string" &&
        ownerState.direction.startsWith("column"),
      style: { [itemChild]: { maxWidth: "none" } },
    },
    {
      props: ({ ownerState }) =>
        !!ownerState.container &&
        (hasSpacing(ownerState.rowSpacing) ||
          hasSpacing(ownerState.columnSpacing)),
      // Variant style callbacks receive the owner state at runtime, but the
      // theme types only declare `theme`.
      style: (props) => {
        const { theme, ownerState } = props as typeof props & {
          ownerState: SpacingOwnerState;
        };
        return legacySpacingStyles(theme, ownerState);
      },
    },
  ],
};
