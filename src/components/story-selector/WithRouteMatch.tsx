import type React from "react";
import { type Params, useParams, useResolvedPath } from "react-router";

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
  const { pathname: url } = useResolvedPath(".");
  return children({ params, url });
};

export default WithRouteMatch;
