import React, { CSSProperties } from "react";

// Strip the native button look so the wrapper renders like the block it
// replaces; keyboard focus and Enter/Space activation come from <button>.
const buttonReset: CSSProperties = {
  display: "block",
  width: "100%",
  padding: 0,
  margin: 0,
  border: 0,
  background: "none",
  color: "inherit",
  font: "inherit",
  textAlign: "inherit",
  cursor: "pointer",
};

/**
 * Block wrapper that is a native button when it has a click handler and a
 * plain div otherwise.
 */
export const ClickableArea: React.FC<{
  onClick?: React.MouseEventHandler<HTMLElement>;
  style?: CSSProperties;
  children?: React.ReactNode;
}> = ({ onClick, style, children }) =>
  onClick ? (
    <button
      type="button"
      onClick={onClick}
      style={{ ...buttonReset, ...style }}
    >
      {children}
    </button>
  ) : (
    <div style={style}>{children}</div>
  );
