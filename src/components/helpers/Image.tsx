import React, { useEffect, useState } from "react";
import { styled } from "@mui/material/styles";
import { createSvgIcon } from "@mui/material/utils";
import CircularProgress from "@mui/material/CircularProgress";

// Reproduces the rendering of mui-image 1.0.9 (fade-in with a
// "materialize" filter, optional spinner, broken-image icon on error) for the props this
// site uses, so pages look the same without the dependency.

const BrokenImageIcon = createSvgIcon(
  <path d="M21 5v6.59l-2.29-2.3c-.39-.39-1.03-.39-1.42 0L14 12.59 10.71 9.3a.9959.9959 0 0 0-1.41 0L6 12.59 3 9.58V5c0-1.1.9-2 2-2h14c1.1 0 2 .9 2 2zm-3 6.42 3 3.01V19c0 1.1-.9 2-2 2H5c-1.1 0-2-.9-2-2v-6.58l2.29 2.29c.39.39 1.02.39 1.41 0l3.3-3.3 3.29 3.29c.39.39 1.02.39 1.41 0l3.3-3.28z" />,
  "BrokenImage"
);

const Img = styled("img")({
  "@keyframes materialize": {
    "0%": { filter: "saturate(20%) contrast(50%) brightness(120%)" },
    "75%": { filter: "saturate(60%) contrast(100%) brightness(100%)" },
    "100%": { filter: "saturate(100%) contrast(100%) brightness(100%)" },
  },
});

const EASING = "cubic-bezier(0.7, 0, 0.6, 1)";

export interface ImageProps {
  src: string;
  alt?: string;
  /** Background of the wrapper while the image loads. */
  bgColor?: string;
  className?: string;
  /** Fade-in length in ms. */
  duration?: number;
  fit?: React.CSSProperties["objectFit"];
  height?: number | string;
  /** Show a spinner until the image loads. */
  showLoading?: boolean;
  style?: React.CSSProperties;
  width?: number | string;
}

const Image: React.FC<ImageProps> = ({
  src,
  alt = "",
  bgColor = "inherit",
  className = "",
  duration = 3000,
  fit = "cover",
  height = "100%",
  showLoading = false,
  style,
  width = "100%",
}) => {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  // React 19 leaves an empty src off the element, so the browser no longer
  // fires the error event that React 18's src="" did. Mark it failed here to
  // keep showing the broken-image icon while there is no URL.
  useEffect(() => {
    if (!src) {
      setError(true);
      setLoaded(false);
    }
  }, [src]);

  return (
    <div
      className="mui-image-wrapper "
      style={{
        width,
        height,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: bgColor,
      }}
    >
      <Img
        src={src || undefined}
        alt={alt}
        className={`mui-image-img ${className}`}
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          objectFit: fit,
          transitionProperty: "opacity",
          transitionDuration: `${duration / 2}ms`,
          transitionTimingFunction: EASING,
          opacity: loaded ? 1 : 0,
          animation: loaded ? `materialize ${duration}ms 1 ${EASING}` : "",
          ...style,
        }}
        onLoad={() => {
          setLoaded(true);
          setError(false);
        }}
        onError={() => {
          setError(true);
          setLoaded(false);
        }}
      />
      <div
        className="mui-image-iconWrapper "
        style={{
          width: "100%",
          marginLeft: "-100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          opacity: loaded ? 0 : 1,
        }}
      >
        {error && (
          <BrokenImageIcon style={{ fontSize: 56, color: "#bdbdbd" }} />
        )}
        {showLoading && !error && !loaded && (
          <CircularProgress size={56} thickness={6} />
        )}
      </div>
    </div>
  );
};

export default Image;
