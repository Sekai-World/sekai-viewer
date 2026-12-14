import type React from "react";
import { useParams } from "react-router";

/**
 * Renders its children only when the route parameter `name` is a number.
 * React Router v6+ has no regex parameters like `:cardId(\d+)`; with this
 * guard, `/card/abc` still renders nothing, as it did with React Router v5.
 */
const NumericParam: React.FC<{ name: string; children: React.ReactNode }> = ({
  name,
  children,
}) => {
  const value = useParams()[name];
  return value !== undefined && /^\d+$/.test(value) ? children : null;
};

export default NumericParam;
