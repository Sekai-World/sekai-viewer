import { useEffect } from "react";
import type { GraphNode } from "../types";
import { useGraphSigma } from "./sigmaOptions";

const characterImageCache = new Map<string, HTMLImageElement>();

const OVERLAY_LAYER = "node-overlays";

/** Draws character icons inside their nodes, above Sigma's WebGL stage. */
export const useGraphOverlayCanvas = (allNodes: Map<string, GraphNode>) => {
  const sigma = useGraphSigma();
  const graph = sigma.getGraph();

  useEffect(() => {
    const canvas = sigma.createCanvas(OVERLAY_LAYER, {
      style: { inset: "0", pointerEvents: "none" },
    });
    const context = canvas.getContext("2d");
    if (!context) {
      sigma.killLayer(OVERLAY_LAYER);
      return;
    }

    let redrawFrame: number | null = null;
    const pendingImages = new Set<HTMLImageElement>();
    const scheduleDraw = () => {
      if (redrawFrame !== null) return;
      redrawFrame = requestAnimationFrame(() => {
        redrawFrame = null;
        drawOverlays();
      });
    };

    const drawOverlays = () => {
      const { width, height } = sigma.getDimensions();
      const pixelRatio = window.devicePixelRatio || 1;
      const targetWidth = Math.max(1, Math.round(width * pixelRatio));
      const targetHeight = Math.max(1, Math.round(height * pixelRatio));
      if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
      }

      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.clearRect(0, 0, width, height);
      graph.forEachNode((node) => {
        const nodeObject = allNodes.get(node);
        const data = sigma.getNodeDisplayData(node);
        if (!nodeObject || !data || data.visibility === "hidden") return;

        const iconUrl = graph.getNodeAttribute(node, "charaIcon") as
          string | undefined;
        const position = sigma.framedGraphToViewport(data);
        const radius = Math.max(7, sigma.scaleSize(data.size));
        if (nodeObject.type === "character" && iconUrl) {
          let image = characterImageCache.get(iconUrl);
          if (!image) {
            image = new Image();
            image.decoding = "async";
            image.src = iconUrl;
            characterImageCache.set(iconUrl, image);
          }
          if (!image.complete && !pendingImages.has(image)) {
            pendingImages.add(image);
            image.addEventListener("load", scheduleDraw, { once: true });
          }
          if (image.complete && image.naturalWidth > 0) {
            context.save();
            context.globalAlpha = Math.max(
              0,
              Math.min(1, sigma.getNodeState(node).appearance?.iconOpacity ?? 1)
            );
            context.beginPath();
            context.arc(position.x, position.y, radius, 0, Math.PI * 2);
            context.clip();
            context.drawImage(
              image,
              position.x - radius,
              position.y - radius,
              radius * 2,
              radius * 2
            );
            context.restore();
          }
        }
      });
    };

    drawOverlays();
    sigma.on("afterRender", drawOverlays);
    sigma.on("resize", drawOverlays);
    return () => {
      if (redrawFrame !== null) cancelAnimationFrame(redrawFrame);
      pendingImages.forEach((image) =>
        image.removeEventListener("load", scheduleDraw)
      );
      sigma.off("afterRender", drawOverlays);
      sigma.off("resize", drawOverlays);
      // Sigma removes its layers itself when it is killed first.
      if (canvas.isConnected) sigma.killLayer(OVERLAY_LAYER);
    };
  }, [allNodes, graph, sigma]);
};
