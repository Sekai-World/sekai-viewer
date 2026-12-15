// @vitest-environment jsdom

import React, { createRef, useLayoutEffect } from "react";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import PixiStage, { type PixiStageHandle, usePixiApp } from "./PixiStage";

const pixiMocks = vi.hoisted(() => ({
  apps: [] as Array<{
    options: Record<string, unknown>;
    renderer: { resolution: number; resize: (w: number, h: number) => void };
    ticker: { autoStart: boolean; started: boolean };
  }>,
  log: [] as string[],
}));

vi.mock("pixi.js", () => ({
  Application: class {
    renderer: {
      resolution: number;
      resize: (w: number, h: number) => void;
      context: { extensions: { loseContext?: object } };
    };
    ticker = {
      autoStart: true,
      started: false,
      start() {
        this.started = true;
      },
    };
    options: Record<string, unknown>;

    constructor(options: Record<string, unknown>) {
      this.options = options;
      this.renderer = {
        resolution: 1,
        resize: (w, h) => pixiMocks.log.push(`resize ${w}x${h}`),
        context: { extensions: { loseContext: {} } },
      };
      pixiMocks.apps.push(this);
    }

    destroy() {
      pixiMocks.log.push("destroy");
      // As in PIXI, a destroyed application has no renderer.
      (this as { renderer: unknown }).renderer = null;
    }
  },
}));

afterEach(cleanup);
beforeEach(() => {
  pixiMocks.apps.length = 0;
  pixiMocks.log.length = 0;
});

function Child() {
  const app = usePixiApp();
  useLayoutEffect(() => () => void pixiMocks.log.push("child cleanup"), []);
  return (
    <span data-testid="child">
      {(app as unknown) === pixiMocks.apps.at(-1) ? "app" : "?"}
    </span>
  );
}

describe("PixiStage", () => {
  it("creates the application on its canvas with @pixi/react 7's options", () => {
    const { container, getByTestId } = render(
      <PixiStage width={300} height={200} options={{ backgroundAlpha: 0 }}>
        <Child />
      </PixiStage>
    );
    const canvas = container.querySelector("canvas");
    expect(pixiMocks.apps).toHaveLength(1);
    const [app] = pixiMocks.apps;
    expect(app.options).toEqual({
      width: 300,
      height: 200,
      view: canvas,
      backgroundAlpha: 0,
      autoDensity: true,
    });
    expect(app.ticker).toMatchObject({ autoStart: false, started: true });
    expect(app.renderer.resolution).toBe(window.devicePixelRatio);
    expect(getByTestId("child").textContent).toBe("app");
  });

  it("resizes the renderer and keeps a fixed resolution", () => {
    const options = { resolution: 2 };
    const { rerender } = render(
      <PixiStage width={300} height={200} options={options} />
    );
    rerender(<PixiStage width={400} height={250} options={options} />);
    expect(pixiMocks.log).toEqual(["resize 300x200", "resize 400x250"]);
    expect(pixiMocks.apps[0].renderer.resolution).toBe(2);
  });

  it("passes canvas props through and exposes the application", () => {
    const onClick = vi.fn();
    const ref = createRef<PixiStageHandle>();
    const { container } = render(
      <PixiStage ref={ref} width={1} height={1} onClick={onClick} />
    );
    fireEvent.click(container.querySelector("canvas")!);
    expect(onClick).toHaveBeenCalledOnce();
    expect(ref.current?.app).toBe(pixiMocks.apps[0]);
  });

  it("keeps one application through React Strict Mode's double mount", async () => {
    const { getByTestId } = render(
      <React.StrictMode>
        <PixiStage width={300} height={200}>
          <Child />
        </PixiStage>
      </React.StrictMode>
    );
    await Promise.resolve();
    expect(pixiMocks.apps).toHaveLength(1);
    expect(pixiMocks.log).not.toContain("destroy");
    expect(pixiMocks.apps[0].renderer.resolution).toBe(window.devicePixelRatio);
    expect(getByTestId("child").textContent).toBe("app");
  });

  it("keeps its application when a Suspense boundary shows it again", async () => {
    let suspend = false;
    const pending = new Promise<void>(() => {});
    function MaySuspend() {
      if (suspend) throw pending;
      return null;
    }
    const tree = () => (
      <React.Suspense fallback={null}>
        <PixiStage width={1} height={1}>
          <Child />
        </PixiStage>
        <MaySuspend />
      </React.Suspense>
    );
    const { rerender, getByTestId } = render(tree());
    suspend = true;
    rerender(tree());
    expect(pixiMocks.log).toContain("child cleanup");
    suspend = false;
    rerender(tree());
    await Promise.resolve();

    expect(pixiMocks.apps).toHaveLength(1);
    expect(pixiMocks.log).not.toContain("destroy");
    expect(getByTestId("child").textContent).toBe("app");
  });

  it("runs children's layout cleanups before destroying the application", async () => {
    const { unmount } = render(
      <PixiStage width={1} height={1}>
        <Child />
      </PixiStage>
    );
    pixiMocks.log.length = 0;
    unmount();
    await Promise.resolve();
    expect(pixiMocks.log).toEqual(["child cleanup", "destroy"]);
  });
});
