import React, { useCallback, useEffect, useRef, useState } from "react";
import IconButton from "@mui/material/IconButton";
import { styled } from "@mui/material/styles";
import FiberManualRecord from "@mui/icons-material/FiberManualRecord";
import NavigateBefore from "@mui/icons-material/NavigateBefore";
import NavigateNext from "@mui/icons-material/NavigateNext";

// Reproduces react-material-ui-carousel 3.4.2 as this site used it
// (fade, no autoplay, swipe, wrap-around navigation, hover-only arrow
// buttons and dot indicators), without its framer-motion dependency.

const FADE_MS = 500;
// framer-motion starts a drag after the pointer moves this far.
const SWIPE_THRESHOLD_PX = 3;

const Root = styled("div")({ position: "relative", overflow: "hidden" });

const ItemWrapper = styled("div")({
  position: "relative",
  width: "100%",
  height: "100%",
});

const Item = styled("div")({
  position: "absolute",
  height: "100%",
  width: "100%",
});

const ButtonWrapper = styled("div")({
  position: "absolute",
  height: "100%",
  top: 0,
  backgroundColor: "transparent",
  zIndex: 1,
  "&:hover": {
    "& button": {
      backgroundColor: "black",
      filter: "brightness(120%)",
      opacity: "0.4",
    },
  },
});

const NavButton = styled(IconButton)({
  margin: "0 10px",
  position: "relative",
  backgroundColor: "#494949",
  top: "calc(50% - 20px) !important",
  color: "white",
  fontSize: "30px",
  transition: "200ms",
  cursor: "pointer",
  opacity: "0",
  "&:hover": {
    opacity: "0.6 !important",
  },
});

const Indicators = styled("div")({
  width: "100%",
  marginTop: "10px",
  textAlign: "center",
});

const IndicatorButton = styled(IconButton, {
  shouldForwardProp: (prop) => prop !== "active",
})<{ active: boolean }>(({ active }) => ({
  cursor: "pointer",
  transition: "200ms",
  padding: 0,
  color: active ? "#494949" : "#afafaf",
  "&:hover": { color: active ? "#494949" : "#1f1f1f" },
  "&:active": { color: active ? "#494949" : "#1f1f1f" },
}));

/** Steps shown one at a time, with arrows, dots and swipe to move. */
const StepCarousel: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const steps = React.Children.toArray(children);
  const last = steps.length - 1;
  const [{ active, prevActive }, setState] = useState({
    active: 0,
    prevActive: 0,
  });
  const [height, setHeight] = useState<number>();
  const activeRef = useRef<HTMLDivElement>(null);
  const swipeStartX = useRef<number | undefined>(undefined);

  const go = (index: number) =>
    setState((state) => ({ active: index, prevActive: state.active }));
  const next = () => go(active + 1 > last ? 0 : active + 1);
  const prev = () => go(active - 1 < 0 ? last : active - 1);

  // The wrapper takes the active step's height. A step inside a dialog
  // that is still opening measures 0, so try again shortly.
  const measure = useCallback(() => {
    const el = activeRef.current;
    if (!el) return undefined;
    if (el.offsetHeight === 0) return window.setTimeout(measure, 100);
    setHeight(el.offsetHeight);
    return undefined;
  }, []);
  useEffect(() => {
    const timer = measure();
    return () => window.clearTimeout(timer);
  }, [active, measure]);

  const onPointerUp = (event: React.PointerEvent) => {
    if (swipeStartX.current === undefined) return;
    const dx = event.clientX - swipeStartX.current;
    swipeStartX.current = undefined;
    if (dx > SWIPE_THRESHOLD_PX) prev();
    else if (dx < -SWIPE_THRESHOLD_PX) next();
  };

  return (
    <Root>
      <ItemWrapper style={{ height }}>
        {steps.map((step, index) => {
          const isActive = index === active;
          // The step being left fades out; the others are hidden.
          const isLeaving = index === prevActive && !isActive;
          return (
            <Item key={index}>
              <div
                style={{ height: "100%", touchAction: "pan-y" }}
                onPointerDown={(event) => {
                  swipeStartX.current = event.clientX;
                }}
                onPointerUp={onPointerUp}
                onPointerCancel={() => {
                  swipeStartX.current = undefined;
                }}
              >
                <div
                  style={{
                    position: "relative",
                    height: "100%",
                    opacity: isActive ? 1 : 0,
                    zIndex: isActive ? 1 : 0,
                    // visibility rather than display, so the opacity transition
                    // also runs on the step coming in.
                    visibility: isActive || isLeaving ? undefined : "hidden",
                    transition: `opacity ${FADE_MS}ms`,
                  }}
                >
                  <div ref={isActive ? activeRef : undefined}>{step}</div>
                </div>
              </div>
            </Item>
          );
        })}
      </ItemWrapper>
      <ButtonWrapper style={{ right: 0 }}>
        <NavButton aria-label="Next" onClick={next}>
          <NavigateNext />
        </NavButton>
      </ButtonWrapper>
      <ButtonWrapper style={{ left: 0 }}>
        <NavButton aria-label="Previous" onClick={prev}>
          <NavigateBefore />
        </NavButton>
      </ButtonWrapper>
      <Indicators>
        {steps.map((_, index) => (
          <IndicatorButton
            key={index}
            active={index === active}
            aria-label={`carousel indicator ${index + 1}`}
            onClick={() => go(index)}
          >
            <FiberManualRecord sx={{ fontSize: "15px" }} />
          </IndicatorButton>
        ))}
      </Indicators>
    </Root>
  );
};

export default StepCarousel;
