import type React from "react";
import { type Params, useParams } from "react-router";
import { useRouteBase } from "../../utils/useRouteBase";

export interface RouteMatch {
  params: Params;
  /** The URL the current route matched. */
  url: string;
}

/**
 * Calls `children` with the current route's match, like the render function
 * children of a React Router v5 `<Route>`.
 */
const WithRouteMatch: React.FC<{
  children: (match: RouteMatch) => React.ReactNode;
}> = ({ children }) => {
  const params = useParams();
  const url = useRouteBase();
  return children({ params, url });
};

export default WithRouteMatch;
