// @vitest-environment jsdom

import React, { createRef } from "react";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type {
  InternalModel,
  Live2DModel,
} from "@sekai-world/pixi-live2d-display-mulmotion";
import type { ILive2DModelData } from "../../types";
import Live2dModel from "./Live2dModel";

class FakeInternalModel {
  listeners = new Map<string, Array<() => void>>();
  coreModel = { setParameterValueById: vi.fn() };
  on(event: string, listener: () => void) {
    this.listeners.set(event, [...(this.listeners.get(event) ?? []), listener]);
    return this;
  }
  off(event: string, listener: () => void) {
    this.listeners.set(
      event,
      (this.listeners.get(event) ?? []).filter((l) => l !== listener)
    );
    return this;
  }
  emit(event: string) {
    for (const listener of this.listeners.get(event) ?? []) listener();
  }
}

class FakeModel {
  x = -1;
  y = -1;
  scale = {
    x: -1,
    y: -1,
    set(x: number, y: number) {
      this.x = x;
      this.y = y;
    },
  };
  internalModel = new FakeInternalModel();
  destroyed = false;
  parent: typeof l2dMocks.stage | null = null;
  constructor(readonly name: string) {}
  destroy(options: object) {
    // As in PIXI, destroying detaches the object from its parent.
    this.parent?.removeChild(this);
    this.destroyed = true;
    l2dMocks.log.push(`destroy ${this.name} ${JSON.stringify(options)}`);
  }
}

const l2dMocks = vi.hoisted(() => ({
  log: [] as string[],
  loads: [] as Array<{ data: unknown; resolve: (model: unknown) => void }>,
  stage: {
    children: [] as unknown[],
    addChild(child: { name: string; parent: unknown }) {
      this.children.push(child);
      child.parent = this;
      l2dMocks.log.push(`add ${child.name}`);
    },
    removeChild(child: { name: string; parent: unknown }) {
      // As in PIXI, removing an object that is not a child does nothing.
      if (!this.children.includes(child)) return;
      this.children = this.children.filter((c) => c !== child);
      child.parent = null;
      l2dMocks.log.push(`remove ${child.name}`);
    },
  },
  app: {} as { stage: unknown },
}));
l2dMocks.app.stage = l2dMocks.stage;

vi.mock("@sekai-world/pixi-live2d-display-mulmotion", () => ({
  Cubism4InternalModel: class {},
  Live2DModel: {
    from: (data: unknown) =>
      new Promise((resolve) => l2dMocks.loads.push({ data, resolve })),
  },
}));

vi.mock("pixi.js", () => ({
  BatchRenderer: {},
  extensions: { add: () => {} },
  Extract: {},
  Ticker: { shared: {} },
  TickerPlugin: {},
}));

vi.mock("./PixiStage", () => ({
  usePixiApp: () => l2dMocks.app,
}));

const destroyOptions = JSON.stringify({
  children: true,
  texture: false,
  baseTexture: false,
});
const modelA = { name: "a" } as unknown as ILive2DModelData;
const modelB = { name: "b" } as unknown as ILive2DModelData;

async function finishLoad(index: number, model: FakeModel) {
  await act(async () => {
    l2dMocks.loads[index].resolve(model);
  });
}

afterEach(cleanup);
beforeEach(() => {
  l2dMocks.log.length = 0;
  l2dMocks.loads.length = 0;
  l2dMocks.stage.children = [];
});

describe("Live2dModel", () => {
  it("shows the loaded model through React Strict Mode", async () => {
    const ref = createRef<Live2DModel<InternalModel>>();
    const { rerender } = render(
      <React.StrictMode>
        <Live2dModel
          ref={ref}
          modelData={modelA}
          x={10}
          y={20}
          scaleX={0.5}
          scaleY={0.25}
        />
      </React.StrictMode>
    );
    // Strict Mode mounts twice, so the first load is discarded.
    expect(l2dMocks.loads).toHaveLength(2);
    const stale = new FakeModel("stale");
    const shown = new FakeModel("shown");
    await finishLoad(0, stale);
    await finishLoad(1, shown);

    expect(l2dMocks.log).toEqual([
      `destroy stale ${destroyOptions}`,
      "add shown",
    ]);
    expect(l2dMocks.stage.children).toEqual([shown]);
    expect(ref.current).toBe(shown as unknown);
    expect([shown.x, shown.y, shown.scale.x, shown.scale.y]).toEqual([
      10, 20, 0.5, 0.25,
    ]);

    rerender(
      <React.StrictMode>
        <Live2dModel ref={ref} modelData={modelA} x={30} />
      </React.StrictMode>
    );
    expect([shown.x, shown.y, shown.scale.x, shown.scale.y]).toEqual([
      30, 0, 0.1, 0.1,
    ]);
  });

  it("replaces the model when modelData changes and destroys it on unmount", async () => {
    const { rerender, unmount } = render(<Live2dModel modelData={modelA} />);
    const first = new FakeModel("first");
    await finishLoad(0, first);

    rerender(<Live2dModel modelData={modelB} />);
    expect(l2dMocks.loads[1].data).toBe(modelB);
    const second = new FakeModel("second");
    await finishLoad(1, second);

    unmount();
    expect(l2dMocks.log).toEqual([
      "add first",
      "remove first",
      `destroy first ${destroyOptions}`,
      "add second",
      "remove second",
      `destroy second ${destroyOptions}`,
    ]);
  });

  it("puts the same model back when a Suspense boundary shows it again", async () => {
    let suspend = false;
    const pending = new Promise<void>(() => {});
    function MaySuspend() {
      if (suspend) throw pending;
      return null;
    }
    const tree = () => (
      <React.Suspense fallback={null}>
        <Live2dModel modelData={modelA} x={5} />
        <MaySuspend />
      </React.Suspense>
    );
    const { rerender } = render(tree());
    const model = new FakeModel("m");
    await finishLoad(0, model);

    suspend = true;
    rerender(tree());
    expect(l2dMocks.stage.children).toEqual([]);
    suspend = false;
    rerender(tree());

    expect(l2dMocks.stage.children).toEqual([model]);
    expect(model.destroyed).toBe(false);
    expect(model.x).toBe(5);
    expect(l2dMocks.loads).toHaveLength(1);
  });

  it("keeps the toolbar parameter overrides after the model updates", async () => {
    const { rerender, unmount } = render(
      <Live2dModel modelData={modelA} parameterValues={{ ParamEyeLOpen: 0 }} />
    );
    const model = new FakeModel("m");
    await finishLoad(0, model);

    model.internalModel.emit("beforeModelUpdate");
    expect(
      model.internalModel.coreModel.setParameterValueById
    ).toHaveBeenLastCalledWith("ParamEyeLOpen", 0);

    rerender(
      <Live2dModel modelData={modelA} parameterValues={{ ParamEyeLOpen: 1 }} />
    );
    expect(l2dMocks.loads).toHaveLength(1);
    model.internalModel.emit("beforeModelUpdate");
    expect(
      model.internalModel.coreModel.setParameterValueById
    ).toHaveBeenLastCalledWith("ParamEyeLOpen", 1);

    unmount();
    expect(model.internalModel.listeners.get("beforeModelUpdate")).toEqual([]);
  });

  it("sets the ref before it calls onReady", async () => {
    vi.useFakeTimers();
    try {
      const ref = createRef<Live2DModel<InternalModel>>();
      const seen: unknown[] = [];
      render(
        <Live2dModel
          ref={ref}
          modelData={modelA}
          onReady={() => seen.push(ref.current)}
        />
      );
      const model = new FakeModel("m");
      l2dMocks.loads[0].resolve(model);
      await Promise.resolve();
      await Promise.resolve();
      act(() => {
        vi.runAllTimers();
      });
      expect(seen).toEqual([model]);
    } finally {
      vi.useRealTimers();
    }
  });
});
