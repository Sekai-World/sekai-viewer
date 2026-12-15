import { useRef, forwardRef, useImperativeHandle, useEffect } from "react";

import { usePixiApp } from "../../components/pixi/PixiStage";

import { extensions, TickerPlugin } from "pixi.js";
extensions.add(TickerPlugin);

import { Live2DController } from "../../utils/Live2DPlayer/Live2DController";
import { LoadStatus } from "../../utils/Live2DPlayer/types.d";
import type {
  ILive2DControllerData,
  ILive2DLoadProgressHandler,
} from "../../utils/Live2DPlayer/types.d";

const StoryReaderLive2DStage = forwardRef<
  { readonly controller?: Live2DController; reloadStage: () => void },
  {
    stageSize: [number, number];
    controllerData: ILive2DControllerData;
    onModelLoad: (status: LoadStatus, error?: unknown) => void;
    onRenderProgress: ILive2DLoadProgressHandler;
  }
>(({ stageSize, controllerData, onModelLoad, onRenderProgress }, ref) => {
  const app = usePixiApp();
  const controller = useRef<Live2DController | undefined>(undefined);
  const disposed = useRef(false);
  const initialConfig = useRef({
    app,
    stageSize,
    controllerData,
    onModelLoad,
    onRenderProgress,
  });
  const initialLoadModel = useRef(loadModel);
  useImperativeHandle(ref, () => {
    return {
      get controller() {
        return controller.current;
      },
      reloadStage: reloadStage,
    };
  });
  useEffect(() => {
    controller.current?.set_stage_size(stageSize);
  }, [stageSize]);
  const pendingDestroy = useRef(false);
  useEffect(() => {
    disposed.current = false;
    if (pendingDestroy.current) {
      // React Strict Mode's simulated remount: keep the controller. Destroying
      // it would unload the scenario's audio and images, which the next
      // controller shares through controllerData.
      pendingDestroy.current = false;
      return destroyLater;
    }
    const {
      app: initialApp,
      stageSize: initialStageSize,
      controllerData: initialControllerData,
      onModelLoad: initialOnModelLoad,
    } = initialConfig.current;
    const nextController = new Live2DController(
      initialApp,
      initialStageSize,
      initialControllerData
    );
    controller.current = nextController;
    //DEBUG
    //window.controller = controller.current;
    //DEBUG/
    if (nextController.layers.live2d.load_status() === "ready") {
      initialOnModelLoad(LoadStatus.Loading);
      nextController.layers.live2d.clear();
      initialLoadModel.current(
        nextController,
        "Failed to load Live2D model to canvas."
      );
    }
    return destroyLater;
    /** Destroys the controller after React Strict Mode had its chance to remount. */
    function destroyLater() {
      disposed.current = true;
      pendingDestroy.current = true;
      queueMicrotask(() => {
        if (!pendingDestroy.current) return;
        pendingDestroy.current = false;
        const activeController = controller.current;
        if (activeController) {
          activeController.destroy();
          controller.current = undefined;
        }
      });
    }
  }, []);
  /**
   * Reloads the Live2D stage and begins loading the model with the current configuration.
   *
   * Does nothing after the component has been disposed.
   */
  function reloadStage() {
    if (disposed.current) return;
    controller.current?.destroy();
    const nextController = new Live2DController(app, stageSize, controllerData);
    controller.current = nextController;
    onModelLoad(LoadStatus.Loading);
    nextController.layers.live2d.clear();
    loadModel(nextController, "Failed to reload Live2D model to canvas.");
  }
  /**
   * Loads a model and reports the result for the active controller.
   *
   * @param nextController - The controller responsible for loading the model
   * @param errorMessage - The message to log when loading fails
   */
  function loadModel(nextController: Live2DController, errorMessage: string) {
    nextController
      .live2d_load_model(0, onRenderProgress)
      .then(() => {
        if (!disposed.current && controller.current === nextController) {
          onModelLoad(LoadStatus.Loaded);
        }
      })
      .catch((error: unknown) => {
        console.error(errorMessage, error);
        if (!disposed.current && controller.current === nextController) {
          onModelLoad(LoadStatus.Ready, error);
        }
      });
  }
  return null;
});
StoryReaderLive2DStage.displayName = "StoryReaderLive2DStage";
export default StoryReaderLive2DStage;
