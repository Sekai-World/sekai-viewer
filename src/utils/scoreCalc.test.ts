// @vitest-environment jsdom
import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { IMusicMeta } from "../types";
import { useScoreCalc } from "./scoreCalc";

// Skill slot weights; ascending order of the first five is slots 1, 3, 2, 4, 0.
const meta = {
  skill_score_solo: [0.5, 0.1, 0.3, 0.2, 0.4, 0.6],
} as IMusicMeta;
// Mixed digit counts: a string sort would put 100 before 20.
const skillRates = [100, 20, 80, 60, 40];

describe("useScoreCalc solo skill order", () => {
  it("puts the highest skill rates on the heaviest slots for the best order", () => {
    const { result } = renderHook(() => useScoreCalc());

    const [rates, members] = result.current.getSoloBestSkillOrderAndRates(
      skillRates,
      meta
    );

    expect(rates).toEqual([100, 20, 60, 40, 80, 100]);
    expect(members).toEqual([1, 4, 3, 2, 0]);
  });

  it("puts the highest skill rates on the lightest slots for the worst order", () => {
    const { result } = renderHook(() => useScoreCalc());

    const [rates, members] = result.current.getSoloWorstSkillOrderAndRates(
      skillRates,
      meta
    );

    expect(rates).toEqual([20, 100, 60, 80, 40, 100]);
    expect(members).toEqual([0, 2, 3, 4, 1]);
  });
});

describe("useScoreCalc event point calculation", () => {
  it("calculates World Link event points using the marathon formula", () => {
    const { result } = renderHook(() => useScoreCalc());

    const point = result.current.getEventPoint(
      1_000_000,
      500_000,
      1,
      3.2,
      5,
      "world_bloom"
    );

    expect(point).toBe(11_408);
    expect(
      result.current.getEventPointPerHour(
        1_000_000,
        500_000,
        1,
        3.2,
        5,
        120,
        "world_bloom"
      )
    ).toBe(273_792);
  });
});
