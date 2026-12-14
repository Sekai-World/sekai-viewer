import { Grid, useMediaQuery, useTheme } from "@mui/material";
import React, {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { LEGACY_GRID_NON_ITEM } from "../../utils/legacyGridCompat";

// only divisor of 12
type GridSize = 1 | 2 | 3 | 4 | 6 | 12 | undefined;

interface GridSizeOptions {
  /**
   * grid size for `xs` and wider (if not overridden) \
   * omit this property or set `undefined` to use default (12)
   */
  xs?: GridSize;
  /**
   * grid size for `sm` and wider (if not overridden) \
   * omit this property or set `undefined` to inherit from `xs` \
   */
  sm?: GridSize;
  /**
   * grid size for `md` and wider (if not overridden) \
   * omit this property or set `undefined` to inherit from `sm` \
   */
  md?: GridSize;
  /**
   * grid size for `lg` and wider (if not overridden) \
   * omit this property or set `undefined` to inherit from `md` \
   */
  lg?: GridSize;
  /**
   * grid size for `xl` and wider \
   * omit this property or set `undefined` to inherit from `lg` \
   */
  xl?: GridSize;
}

type CompleteGridSizeOptions = {
  [T in keyof Required<GridSizeOptions>]: Exclude<GridSize, undefined>;
};

interface IISProps<T> {
  readonly ViewComponent: React.ComponentType<{ data?: T; index?: number }>;
  readonly callback: (
    entries: readonly IntersectionObserverEntry[],
    setHasMore: React.Dispatch<React.SetStateAction<boolean>>
  ) => void;
  readonly data: readonly T[];
  readonly gridSize?: Readonly<GridSizeOptions>;
  readonly viewProps?: Readonly<Record<string, unknown>>;
  readonly onComponentClick?: (data: T) => void;
}

// NOTE: `breakpoints` must be sorted ascending by size
const breakpoints = ["xs", "sm", "md", "lg", "xl"] as const;

const defaultXSGridSize: GridSize = 12;
const defaultGridSize: Readonly<GridSizeOptions> = {
  xs: defaultXSGridSize,
  md: 4,
};

function useBreakpoint(): keyof GridSizeOptions {
  const theme = useTheme();

  // NOTE: The number of calls to `useMediaQuery` must always be constant.
  // https://en.reactjs.org/docs/hooks-rules.html#only-call-hooks-at-the-top-level
  const downBreakpoints = breakpoints.map(
    (breakpoint) =>
      // NOTE: `down` includes itself
      // eslint-disable-next-line react-hooks/rules-of-hooks
      useMediaQuery(theme.breakpoints.down(breakpoint)) && breakpoint
  );

  // NOTE: `down('xl')` always returns `true` so `|| breakpoints[breakpoints.length - 1]`
  //       is not actually needed, but it's written for clarity and typing.
  return downBreakpoints.find(Boolean) || breakpoints[breakpoints.length - 1];
}

function transformToCompleteGridSizeOptions(
  _gridSize?: Readonly<GridSizeOptions> | undefined
): CompleteGridSizeOptions {
  // use default if gridSize is not provided
  // not using defaults per properties because `{ md: 4 }` would not be desired
  const gridSize = {
    ...(_gridSize || defaultGridSize),
  };

  // inherit the value of the smaller breakpoint if not specified
  breakpoints.forEach((v, i, a) => {
    if (!gridSize[v]) {
      gridSize[v] = i > 0 ? gridSize[a[i - 1]] : defaultXSGridSize;
    }
  });

  return gridSize as CompleteGridSizeOptions;
}

function InfiniteScroll<T>({
  ViewComponent,
  callback,
  data,
  gridSize: _gridSize,
  viewProps,
  onComponentClick,
}: React.PropsWithChildren<IISProps<T & { id: number }>>): React.ReactElement<
  IISProps<T>
> {
  // this is necessary because of `viewGridSize`
  const gridSize = transformToCompleteGridSizeOptions(_gridSize);

  const breakpoint = useBreakpoint();

  const [hasMore, setHasMore] = useState<boolean>(true);

  const observerCallback = useCallback(
    (entries: readonly IntersectionObserverEntry[]) =>
      callback(entries, setHasMore),
    [callback]
  );
  // const observer = useRef(
  //   new IntersectionObserver(observerCallback, {
  //     threshold: 0.5,
  //   })
  // );
  const listElementRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setHasMore(true);
  }, [data]);

  useEffect(() => {
    const currentObserver = new IntersectionObserver(observerCallback, {
      threshold: 0.2,
    });
    const currentElement = listElementRef.current;
    if (currentElement) currentObserver.observe(currentElement);

    return () => {
      if (currentElement) {
        currentObserver.disconnect();
      }
    };
  }, [observerCallback]);

  const viewGridSize = gridSize[breakpoint];
  const itemsPerRow = 12 / viewGridSize;
  const numPlaceholders = data.length ? itemsPerRow : itemsPerRow * 2;

  return (
    <Fragment>
      <Grid
        className={LEGACY_GRID_NON_ITEM}
        container
        direction="row"
        spacing={1}
      >
        {data.length
          ? data.map((data, i) => (
              <Grid
                key={data.id}
                onClick={() => {
                  if (onComponentClick) onComponentClick(data);
                }}
                size={{
                  xs: gridSize.xs,
                  sm: gridSize.sm,
                  md: gridSize.md,
                  lg: gridSize.lg,
                  xl: gridSize.xl,
                }}
              >
                <ViewComponent data={data} index={i} {...viewProps} />
              </Grid>
            ))
          : null}
      </Grid>
      <Grid
        className={LEGACY_GRID_NON_ITEM}
        container
        direction="row"
        ref={listElementRef}
        sx={{ display: hasMore ? "flex" : "none", paddingTop: "4px" }}
        spacing={1}
      >
        {Array.from({
          length: numPlaceholders,
        }).map((_, i) => (
          <Grid
            key={`empty-${i}`}
            size={{
              xs: gridSize.xs,
              sm: gridSize.sm,
              md: gridSize.md,
              lg: gridSize.lg,
              xl: gridSize.xl,
            }}
          >
            <ViewComponent />
          </Grid>
        ))}
      </Grid>
    </Fragment>
  );
}

export default InfiniteScroll;
