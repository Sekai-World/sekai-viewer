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
  useRef,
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
  parameterValues?: Record<string, number>;
}

extensions.add(TickerPlugin, Extract, BatchRenderer);

const destroyOptions = { children: true, texture: false, baseTexture: false };

type InternalModelEmitter = {
  on: (event: string, listener: () => void) => void;
  off: (event: string, listener: () => void) => void;
};

/**
 * Loads `modelData` and shows the model on the enclosing `PixiStage`, like
 * the `PixiComponent` of `@pixi/react` did: the ref is the model, and a model
 * that is replaced or unmounted is removed from the stage and destroyed.
 */
const Live2dModel = forwardRef<
  Live2DModel<InternalModel>,
  Live2dModelProps & { modelData?: ILive2DModelData; onReady?: () => void }
>(({ modelData, onReady, x, y, scaleX, scaleY, parameterValues }, ref) => {
  const app = usePixiApp();
  const [model, setModel] = useState<Live2DModel<InternalModel>>();
  const parameterValuesRef = useRef(parameterValues);
  useEffect(() => {
    parameterValuesRef.current = parameterValues;
  }, [parameterValues]);
  useImperativeHandle(
    ref,
    () => (model ?? null) as Live2DModel<InternalModel>,
    [model]
  );
  useEffect(() => {
    let cancelled = false;
    let loaded: Live2DModel<InternalModel> | undefined;
    let applyParameterValues: (() => void) | undefined;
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
      loaded = _model;
      const internalModel = _model.internalModel;
      if (internalModel instanceof Cubism4InternalModel) {
        internalModel.coreModel.setOverwriteFlagForModelCullings(true);
      }
      // The engine rewrites parameters every frame (idle motion, breath,
      // auto-blink). Re-apply the toolbar's overrides after those writes and
      // before the model is updated, so a value the user set stays set.
      const coreModel = (internalModel as Cubism4InternalModel).coreModel as
        | {
            setParameterValueById?: (id: string, value: number) => void;
          }
        | undefined;
      const setParameterValueById =
        coreModel?.setParameterValueById?.bind(coreModel);
      if (setParameterValueById) {
        applyParameterValues = () => {
          const values = parameterValuesRef.current;
          if (!values) return;
          for (const [id, value] of Object.entries(values)) {
            setParameterValueById(id, value);
          }
        };
        const emitter = internalModel as unknown as InternalModelEmitter;
        emitter.on("beforeModelUpdate", applyParameterValues);
      }
      // Commit now, as @pixi/react did, so the ref is set before onReady.
      flushSync(() => setModel(_model));
      if (onReady) {
        setTimeout(() => onReady());
      }
    };

    func().catch((error: unknown) => {
      console.error("Failed to load Live2D model:", error);
    });
    return () => {
      cancelled = true;
      setModel(undefined);
      if (loaded) {
        if (applyParameterValues) {
          (loaded.internalModel as unknown as InternalModelEmitter).off(
            "beforeModelUpdate",
            applyParameterValues
          );
        }
        // This load owns its model. On unmount this passive cleanup runs
        // before the stage destroys its application.
        loaded.destroy(destroyOptions);
      }
    };
  }, [modelData, onReady]);

  // Layout effects, as @pixi/react applied props and attached the model when
  // it committed. They live here and not in a child that mounts with the
  // model, whose effects React Strict Mode would replay. They only attach and
  // detach the model, so a Suspense boundary hiding and showing the stage
  // again puts the same model back.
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
    };
  }, [app, model]);

  return null;
});
Live2dModel.displayName = "Live2dModel";

export default Live2dModel;
