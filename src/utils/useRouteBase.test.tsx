// @vitest-environment jsdom

import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { useRouteBase } from "./useRouteBase";

afterEach(cleanup);

function Base() {
  return <span data-testid="base">{useRouteBase()}</span>;
}

function baseAt(url: string, routes: React.ReactNode) {
  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>{routes}</Routes>
    </MemoryRouter>
  );
  return screen.getByTestId("base").textContent;
}

describe("useRouteBase", () => {
  it("excludes the splat of a splat route", () => {
    expect(
      baseAt(
        "/storyreader/eventStory/12/3",
        <Route path="/storyreader/*" element={<Base />} />
      )
    ).toBe("/storyreader");
  });

  it("works in nested splat routes", () => {
    function Level() {
      return (
        <Routes>
          <Route path="eventStory/*" element={<Base />} />
        </Routes>
      );
    }
    expect(
      baseAt(
        "/storyreader/eventStory/12/3",
        <Route path="/storyreader/*" element={<Level />} />
      )
    ).toBe("/storyreader/eventStory");
  });

  it("is the matched URL of a route with parameters", () => {
    expect(
      baseAt("/card/12", <Route path="/card/:cardId" element={<Base />} />)
    ).toBe("/card/12");
  });

  it("drops a trailing slash", () => {
    expect(baseAt("/card/", <Route path="/card" element={<Base />} />)).toBe(
      "/card"
    );
  });
});
