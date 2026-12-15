// @vitest-environment jsdom

import React from "react";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import Image from "./Image";

const parts = (container: HTMLElement) => ({
  wrapper: container.querySelector<HTMLDivElement>(".mui-image-wrapper")!,
  img: container.querySelector<HTMLImageElement>("img")!,
  icons: container.querySelector<HTMLDivElement>(".mui-image-iconWrapper")!,
});

describe("Image", () => {
  afterEach(cleanup);

  it("renders mui-image's defaults and stays hidden until loaded", () => {
    const { container } = render(<Image src="a.png" alt="A" />);
    const { wrapper, img, icons } = parts(container);
    expect(wrapper.style.width).toBe("100%");
    expect(wrapper.style.height).toBe("100%");
    expect(wrapper.style.backgroundColor).toBe("inherit");
    expect(img.getAttribute("src")).toBe("a.png");
    expect(img.alt).toBe("A");
    expect(img.style.objectFit).toBe("cover");
    expect(img.style.opacity).toBe("0");
    expect(img.style.transitionDuration).toBe("1500ms");
    expect(icons.style.opacity).toBe("1");
    expect(icons.childElementCount).toBe(0);
  });

  it("fades in with the materialize animation once loaded", () => {
    const { container } = render(<Image src="a.png" duration={1000} />);
    const { img, icons } = parts(container);
    fireEvent.load(img);
    expect(img.style.opacity).toBe("1");
    expect(img.style.animationName).toBe("materialize");
    expect(img.style.animationDuration).toBe("1000ms");
    expect(icons.style.opacity).toBe("0");
  });

  it("passes size, fit, background, class and style through", () => {
    const { container } = render(
      <Image
        src="a.png"
        width={64}
        height="2em"
        fit="contain"
        bgColor=""
        className="extra"
        style={{ borderRadius: "4px" }}
      />
    );
    const { wrapper, img } = parts(container);
    expect(wrapper.style.width).toBe("64px");
    expect(wrapper.style.height).toBe("2em");
    expect(wrapper.style.backgroundColor).toBe("");
    expect(img.style.objectFit).toBe("contain");
    expect(img.style.borderRadius).toBe("4px");
    expect(img.className).toContain("mui-image-img extra");
  });

  it("shows a spinner while loading when showLoading is set", () => {
    const { container } = render(<Image src="a.png" showLoading />);
    const { img } = parts(container);
    expect(container.querySelector('[role="progressbar"]')).not.toBeNull();
    fireEvent.load(img);
    expect(container.querySelector('[role="progressbar"]')).toBeNull();
  });

  it("shows the broken-image icon when loading fails", () => {
    const { container } = render(<Image src="missing.png" showLoading />);
    fireEvent.error(parts(container).img);
    expect(
      container.querySelector('[data-testid="BrokenImageIcon"]')
    ).not.toBeNull();
    expect(container.querySelector('[role="progressbar"]')).toBeNull();
  });

  it("shows the broken-image icon while src is empty, until the URL loads", () => {
    const { container, rerender } = render(<Image src="" showLoading />);
    const broken = () =>
      container.querySelector('[data-testid="BrokenImageIcon"]');
    expect(parts(container).img.hasAttribute("src")).toBe(false);
    expect(broken()).not.toBeNull();
    expect(container.querySelector('[role="progressbar"]')).toBeNull();

    rerender(<Image src="a.png" showLoading />);
    expect(broken()).not.toBeNull();
    fireEvent.load(parts(container).img);
    expect(broken()).toBeNull();
    expect(parts(container).img.style.opacity).toBe("1");
  });
});
