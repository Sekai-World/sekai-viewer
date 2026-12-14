import { useContext } from "react";
import { UNSAFE_RouteContext } from "react-router";

/**
 * The part of the URL the current route matched, without its splat (`/*`)
 * and without a trailing slash: the `match.url` of React Router v5. For a
 * route without parameters it equals v5's `match.path`.
 *
 * `useResolvedPath(".")` is not the same: inside a splat route, React Router
 * v7 resolves it to the whole URL.
 */
export function useRouteBase(): string {
  const { matches } = useContext(UNSAFE_RouteContext);
  return matches[matches.length - 1]?.pathnameBase ?? "/";
}
