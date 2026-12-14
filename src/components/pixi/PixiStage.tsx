import React, {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Application, type IApplicationOptions } from "pixi.js";

const PixiAppContext = createContext<Application | null>(null);

/** The PIXI application of the enclosing `PixiStage`. */
export function usePixiApp(): Application {
  const app = useContext(PixiAppContext);
  if (!app) throw new Error("usePixiApp must be used inside a PixiStage.");
  return app;
}

/**
 * Logs an error thrown by the stage's children and stops rendering them,
 * leaving the rest of the page alone. `@pixi/react` rendered them in a React
 * root of their own: an error in their effects only unmounted that root,
 * while a render error reached the page's error handling.
 */
class PixiChildrenBoundary extends React.Component<
  { children?: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown, errorInfo: React.ErrorInfo) {
    console.error("Error occurred in `PixiStage`.", error, errorInfo);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export interface PixiStageHandle {
  /** The PIXI application, or `null` before mount and after unmount. */
  readonly app: Application | null;
}

export interface PixiStageProps extends Omit<
  React.CanvasHTMLAttributes<HTMLCanvasElement>,
  "width" | "height" | "children"
> {
  width: number;
  height: number;
  /** Read once, when the stage mounts, except for `resolution`. */
  options?: Partial<IApplicationOptions>;
  children?: React.ReactNode;
}

/**
 * A `<canvas>` with a PIXI application, like the `Stage` of `@pixi/react` 7
 * with its default props (`raf` on): the ticker renders every frame. The
 * application is created on mount, resized when `width`, `height` or
 * `options.resolution` change, and destroyed on unmount. Its children are
 * rendered once the application exists and can read it with `usePixiApp`.
 */
const PixiStage = forwardRef<PixiStageHandle, PixiStageProps>(
  ({ width, height, options, children, ...canvasProps }, ref) => {
    const canvas = useRef<HTMLCanvasElement>(null);
    const appRef = useRef<Application | null>(null);
    const [app, setApp] = useState<Application>();
    const pendingDestroy = useRef(false);
    const initialConfig = useRef({ width, height, options });

    useImperativeHandle(
      ref,
      () => ({
        get app() {
          return appRef.current;
        },
      }),
      []
    );

    // Created in a layout effect, as `@pixi/react` did in componentDidMount.
    useLayoutEffect(() => {
      if (appRef.current) {
        // Mounted again without being destroyed, by React Strict Mode's
        // simulated remount or by a Suspense boundary showing the stage
        // again: keep the application.
        pendingDestroy.current = false;
        return;
      }
      const { width, height, options } = initialConfig.current;
      const nextApp = new Application({
        width,
        height,
        view: canvas.current!,
        ...options,
        autoDensity: options?.autoDensity !== false,
      });
      nextApp.ticker.autoStart = false;
      nextApp.ticker.start();
      appRef.current = nextApp;
      setApp(nextApp);
    }, []);

    // Destroyed after a passive effect cleanup: when the stage unmounts,
    // React runs every layout effect cleanup first, so children such as
    // Live2dModel detach their display objects before the application goes
    // away. The microtask lets React Strict Mode's simulated remount, which
    // follows synchronously, keep the application.
    useEffect(
      () => () => {
        pendingDestroy.current = true;
        queueMicrotask(() => {
          if (!pendingDestroy.current) return;
          pendingDestroy.current = false;
          appRef.current?.destroy();
          appRef.current = null;
        });
      },
      []
    );

    const resolution = options?.resolution;
    useLayoutEffect(() => {
      if (!app) return;
      const updateSize = () => {
        if (resolution) app.renderer.resolution = resolution;
        else app.renderer.resolution = window.devicePixelRatio;
        app.renderer.resize(width, height);
      };
      updateSize();
      // Follow the device pixel ratio when the resolution is automatic.
      const { options } = initialConfig.current;
      if (
        options?.autoDensity &&
        window.matchMedia &&
        options.resolution === undefined
      ) {
        const mediaQuery = window.matchMedia(
          "(-webkit-min-device-pixel-ratio: 1.3), (min-resolution: 120dpi)"
        );
        mediaQuery.addEventListener("change", updateSize);
        return () => mediaQuery.removeEventListener("change", updateSize);
      }
    }, [app, width, height, resolution]);

    return (
      <>
        <canvas {...canvasProps} ref={canvas} />
        {app && (
          <PixiAppContext.Provider value={app}>
            <PixiChildrenBoundary>{children}</PixiChildrenBoundary>
          </PixiAppContext.Provider>
        )}
      </>
    );
  }
);
PixiStage.displayName = "PixiStage";

export default PixiStage;
