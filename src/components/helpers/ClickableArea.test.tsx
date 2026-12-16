// @vitest-environment jsdom

import React from "react";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ClickableArea } from "./ClickableArea";

describe("ClickableArea", () => {
  afterEach(cleanup);

  it("renders a block button that runs onClick", () => {
    const onClick = vi.fn();
    const { container } = render(
      <ClickableArea onClick={onClick} style={{ cursor: "zoom-in" }}>
        <span>content</span>
      </ClickableArea>
    );
    const button = container.querySelector("button")!;

    expect(button.type).toBe("button");
    expect(button.style.display).toBe("block");
    expect(button.style.width).toBe("100%");
    expect(button.style.cursor).toBe("zoom-in");
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders a plain div without onClick", () => {
    const { container } = render(
      <ClickableArea style={{ width: "50%" }}>
        <span>content</span>
      </ClickableArea>
    );

    expect(container.querySelector("button")).toBeNull();
    const div = container.firstElementChild as HTMLElement;
    expect(div.tagName).toBe("DIV");
    expect(div.style.width).toBe("50%");
  });
});
