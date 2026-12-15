import { useRef, useImperativeHandle, forwardRef, useEffect } from "react";
import { usePixiApp } from "../../components/pixi/PixiStage";
import { ChibiPlayer } from "../../utils/ChibiPlayer/ChibiPlayer";

const ChibiStage = forwardRef<
  { player: ChibiPlayer | null },
  { stageSize: [number, number] }
>(({ stageSize }, ref) => {
  const app = usePixiApp();
  const player = useRef<ChibiPlayer | null>(null);
  const initialConfig = useRef({ app, stageSize });
  useImperativeHandle(ref, () => ({
    player: player.current,
  }));
  useEffect(() => {
    if (player.current) player.current.setStageSize(stageSize);
  }, [stageSize]);
  const pendingDestroy = useRef(false);
  useEffect(() => {
    if (pendingDestroy.current) {
      // React Strict Mode's simulated remount: keep the player.
      pendingDestroy.current = false;
    } else {
      const { app: initialApp, stageSize: initialStageSize } =
        initialConfig.current;
      player.current = new ChibiPlayer(initialApp, initialStageSize);
    }
    return () => {
      // Destroy after React Strict Mode had its chance to remount.
      pendingDestroy.current = true;
      queueMicrotask(() => {
        if (!pendingDestroy.current) return;
        pendingDestroy.current = false;
        if (player.current) {
          player.current.destroy();
          player.current = null;
        }
      });
    };
  }, []);
  return null;
});

ChibiStage.displayName = "ChibiStage";
export default ChibiStage;
