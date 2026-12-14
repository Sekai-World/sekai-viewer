import {
  Cubism4InternalModel,
  InternalModel,
  Live2DModel,
} from "@sekai-world/pixi-live2d-display-mulmotion";
import {
  BatchRenderer,
  extensions,
  Extract,
  TickerPlugin,
  Ticker,
} from "pixi.js";
import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { ILive2DModelData } from "../../types";
import { usePixiApp } from "./PixiStage";

interface Live2dModelProps {
  x?: number;
  y?: number;
  scaleX?: number;
  scaleY?: number;
}

extensions.add(TickerPlugin, Extract, BatchRenderer);

const destroyOptions = { children: true, texture: false, baseTexture: false };

/**
 * Loads `modelData` and shows the model on the enclosing `PixiStage`, like
 * the `PixiComponent` of `@pixi/react` did: the ref is the model, and a model
 * that is replaced or unmounted is removed from the stage and destroyed.
 */
const Live2dModel = forwardRef<
  Live2DModel<InternalModel>,
  Live2dModelProps & { modelData?: ILive2DModelData; onReady?: () => void }
>(({ modelData, onReady, x, y, scaleX, scaleY }, ref) => {
  const app = usePixiApp();
  const [model, setModel] = useState<Live2DModel<InternalModel>>();
  useImperativeHandle(ref, () => model!, [model]);
  useEffect(() => {
    let cancelled = false;
    const func = async () => {
      if (!modelData) {
        return;
      }
      const _model = await Live2DModel.from(modelData, {
        autoFocus: false,
        autoHitTest: false,
        ticker: Ticker.shared,
      });
      if (cancelled) {
        // A newer load, or React Strict Mode's second mount, took over.
        _model.destroy(destroyOptions);
        return;
      }
      const internalModel = _model.internalModel;
      if (internalModel instanceof Cubism4InternalModel) {
        internalModel.coreModel.setOverwriteFlagForModelCullings(true);
      }
      // Commit now, as @pixi/react did, so the ref is set before onReady.
      flushSync(() => setModel(_model));
      if (onReady) {
        setTimeout(() => onReady());
      }
    };

    func();
    return () => {
      cancelled = true;
      setModel(undefined);
    };
  }, [modelData, onReady]);

  // Layout effects, so the model is gone before the stage destroys its
  // application. They live here and not in a child that mounts with the
  // model: React Strict Mode replays the effects of newly mounted components,
  // which would destroy a model that is still shown.
  useLayoutEffect(() => {
    if (!model) return;
    model.x = x ?? 0;
    model.y = y ?? 0;
    model.scale.set(scaleX ?? 0.1, scaleY ?? 0.1);
  });
  useLayoutEffect(() => {
    if (!model) return;
    app.stage.addChild(model);
    return () => {
      app.stage.removeChild(model);
      model.destroy(destroyOptions);
    };
  }, [app, model]);

  return null;
});
Live2dModel.displayName = "Live2dModel";

export default Live2dModel;
