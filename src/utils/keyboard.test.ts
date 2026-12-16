// @vitest-environment jsdom
import type { KeyboardEvent } from "react";
import { describe, expect, it, vi } from "vitest";
import { clickOnActivationKey } from "./keyboard";

function keyEvent(key: string, target: HTMLElement) {
  const preventDefault = vi.fn();
  const event = {
    key,
    currentTarget: target,
    preventDefault,
  } as unknown as KeyboardEvent<HTMLElement>;
  return { event, preventDefault };
}

describe("clickOnActivationKey", () => {
  it.each(["Enter", " "])("clicks the element on %j", (key) => {
    const div = document.createElement("div");
    const onClick = vi.fn();
    div.addEventListener("click", onClick);
    const { event, preventDefault } = keyEvent(key, div);

    clickOnActivationKey(event);

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(preventDefault).toHaveBeenCalledTimes(1);
  });

  it("ignores other keys", () => {
    const div = document.createElement("div");
    const onClick = vi.fn();
    div.addEventListener("click", onClick);
    const { event, preventDefault } = keyEvent("a", div);

    clickOnActivationKey(event);

    expect(onClick).not.toHaveBeenCalled();
    expect(preventDefault).not.toHaveBeenCalled();
  });
});
