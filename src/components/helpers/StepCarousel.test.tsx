// @vitest-environment jsdom

import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import StepCarousel from "./StepCarousel";

const renderSteps = () =>
  render(
    <StepCarousel>
      <p>one</p>
      <p>two</p>
      <p>three</p>
    </StepCarousel>
  );

// The element whose opacity and visibility show a step.
const stepBox = (text: string) =>
  screen.getByText(text).parentElement!.parentElement!;
const shown = () =>
  ["one", "two", "three"].filter((t) => stepBox(t).style.opacity === "1");

describe("StepCarousel", () => {
  afterEach(cleanup);

  it("shows the first step and hides the rest", () => {
    renderSteps();
    expect(shown()).toEqual(["one"]);
    expect(stepBox("two").style.visibility).toBe("hidden");
    expect(screen.getAllByLabelText(/carousel indicator/)).toHaveLength(3);
  });

  it("moves with the arrows and wraps around", () => {
    renderSteps();
    fireEvent.click(screen.getByLabelText("Next"));
    expect(shown()).toEqual(["two"]);
    // The step being left stays rendered while it fades out.
    expect(stepBox("one").style.visibility).toBe("");
    fireEvent.click(screen.getByLabelText("Previous"));
    fireEvent.click(screen.getByLabelText("Previous"));
    expect(shown()).toEqual(["three"]);
    fireEvent.click(screen.getByLabelText("Next"));
    expect(shown()).toEqual(["one"]);
  });

  it("jumps to a step from its indicator", () => {
    renderSteps();
    fireEvent.click(screen.getByLabelText("carousel indicator 3"));
    expect(shown()).toEqual(["three"]);
  });

  it("moves on a horizontal swipe but not on a click", () => {
    renderSteps();
    const surface = stepBox("one").parentElement!;
    fireEvent.pointerDown(surface, { clientX: 200 });
    fireEvent.pointerUp(surface, { clientX: 201 });
    expect(shown()).toEqual(["one"]);
    fireEvent.pointerDown(surface, { clientX: 200 });
    fireEvent.pointerUp(surface, { clientX: 120 });
    expect(shown()).toEqual(["two"]);
    const surfaceTwo = stepBox("two").parentElement!;
    fireEvent.pointerDown(surfaceTwo, { clientX: 100 });
    fireEvent.pointerUp(surfaceTwo, { clientX: 180 });
    expect(shown()).toEqual(["one"]);
  });
});
