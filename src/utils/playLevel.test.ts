import { describe, expect, it } from "vitest";
import { formatPlayLevel } from "./playLevel";

describe("formatPlayLevel", () => {
  it("adds the plus marker after the level", () => {
    expect(formatPlayLevel(29, true)).toBe("29+");
  });

  it("shows the plain level without the marker", () => {
    expect(formatPlayLevel(29, false)).toBe("29");
    expect(formatPlayLevel(29)).toBe("29");
  });
});
