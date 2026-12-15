import { useEffect } from "react";
import type { GraphNode } from "../types";
import { hexToRgb } from "../helpers";
import { getGraphFocusState } from "./graphFocusState";
import {
  type EdgeAppearance,
  type NodeAppearance,
  useGraphSigma,
} from "./sigmaOptions";

const FADED_NODE_COLOR_LIGHT = "#cbd5e1";
const FADED_NODE_COLOR_DARK = "#1e293b";

const blendColors = (
  source: string,
  target: string,
  amount: number
): string => {
  const [sourceR, sourceG, sourceB] = hexToRgb(source);
  const [targetR, targetG, targetB] = hexToRgb(target);
  const mix = (from: number, to: number) =>
    Math.round(from + (to - from) * amount);
  return `rgb(${mix(sourceR, targetR)}, ${mix(sourceG, targetG)}, ${mix(sourceB, targetB)})`;
};

const edgePairKey = (source: string, target: string): string =>
  [source, target].sort((left, right) => left.localeCompare(right)).join("::");

interface GraphAppearanceProps {
  allNodes: Map<string, GraphNode>;
  selectedNodes: string[];
  focusNodes?: Set<string>;
  hoveredNode: string | null;
  secondaryLabels: Set<string>;
  darkMode?: boolean;
  fullscreen?: boolean;
  nodeSizeMultiplier: number;
  labelColor: string;
  focusColor: string;
  surfaceColor: string;
  onVisibleStatsChange: (stats: { nodes: number; edges: number }) => void;
}

export const useGraphAppearance = ({
  allNodes,
  selectedNodes,
  focusNodes,
  hoveredNode,
  secondaryLabels,
  darkMode,
  fullscreen,
  nodeSizeMultiplier,
  labelColor,
  focusColor,
  surfaceColor,
  onVisibleStatsChange,
}: GraphAppearanceProps) => {
  const sigma = useGraphSigma();
  const graph = sigma.getGraph();

  useEffect(() => {
    const { visible, relationFades, stats } = getGraphFocusState(
      graph,
      allNodes,
      selectedNodes,
      focusNodes
    );
    onVisibleStatsChange(stats);

    const fadedNode = darkMode ? FADED_NODE_COLOR_DARK : FADED_NODE_COLOR_LIGHT;
    const nodeSizeScale = (fullscreen ? 0.75 : 1) * nodeSizeMultiplier;
    const connectivity = new Map<string, number>();
    graph.forEachEdge((_edge, _data, source, target) => {
      const key = edgePairKey(source, target);
      connectivity.set(key, (connectivity.get(key) ?? 0) + 1);
    });
    const maxConnectivity = Math.max(...connectivity.values(), 1);

    graph.forEachNode((node, data) => {
      const storedBaseColor = data.baseColor as unknown;
      const nodeObj = allNodes.get(node);
      const isSecondary =
        nodeObj?.type === "event" ||
        nodeObj?.type === "term" ||
        nodeObj?.type === "fact";
      const isSelected = selectedNodes.includes(node);
      const isHovered = hoveredNode === node;
      const emphasized = isSelected || isHovered;
      const showSecondaryLabel = secondaryLabels.has(node);
      const fade = relationFades.get(node) ?? 0;
      const importanceFade = Number(data.importanceFade);
      const size = Number(data.size) * nodeSizeScale;
      const label = typeof data.label === "string" ? data.label : "";
      const isFocusMode = selectedNodes.length > 0 || Boolean(focusNodes);
      const baseColor =
        isFocusMode && typeof storedBaseColor === "string"
          ? storedBaseColor
          : String(data.color);
      const color =
        visible?.has(node) === false
          ? baseColor
          : blendColors(baseColor, fadedNode, fade);
      const labelFade = isFocusMode
        ? fade
        : Number.isFinite(importanceFade)
          ? importanceFade
          : 0;
      const nodeLabelColor =
        visible?.has(node) === false
          ? labelColor
          : blendColors(labelColor, fadedNode, labelFade);
      const shared = { focusColor, surfaceColor };

      let appearance: NodeAppearance;
      if (emphasized) {
        appearance = {
          ...shared,
          label: label || (nodeObj && "name" in nodeObj ? nodeObj.name : ""),
          color: baseColor,
          labelColor: nodeLabelColor,
          iconOpacity: 1,
          size: size * (isSelected ? 1.5 : 1.28),
          hidden: false,
          forceLabel: true,
          focused: true,
        };
      } else if (!visible || visible.has(node)) {
        appearance = {
          ...shared,
          color,
          labelColor: nodeLabelColor,
          iconOpacity: Math.max(0, 1 - fade),
          size,
          label: isSecondary && !showSecondaryLabel ? "" : label,
          hidden: false,
          forceLabel: isSecondary && showSecondaryLabel,
          focused: false,
        };
      } else {
        appearance = {
          ...shared,
          color,
          labelColor: nodeLabelColor,
          iconOpacity: 0,
          size,
          label: "",
          hidden: true,
          forceLabel: false,
          focused: false,
        };
      }
      sigma.setNodeState(node, { appearance });
    });

    graph.forEachEdge((edge, data, source, target) => {
      let appearance: EdgeAppearance;
      if (visible && (!visible.has(source) || !visible.has(target))) {
        appearance = {
          color: String(data.color),
          size: Number(data.size),
          hidden: true,
        };
      } else {
        const pairCount = connectivity.get(edgePairKey(source, target)) ?? 1;
        const attributeCount = Number(data.multiplicity);
        const multiplicity = Number.isFinite(attributeCount)
          ? Math.max(pairCount, attributeCount)
          : pairCount;
        const strength =
          maxConnectivity > 1 ? (multiplicity - 1) / (maxConnectivity - 1) : 0;
        const weakColor = darkMode ? "#64748b" : "#94a3b8";
        const strongColor = darkMode ? "#f8fafc" : "#111827";
        appearance = {
          color: blendColors(
            weakColor,
            strongColor,
            Math.min(1, Math.max(0, strength))
          ),
          size: 1.25 + Math.min(1, strength) * 3,
          hidden: false,
        };
      }
      sigma.setEdgeState(edge, { appearance });
    });
    // State changes alone do not rebuild Sigma's label grid, so nodes shown
    // again after being hidden would keep no label until the next resize.
    sigma.scheduleRefresh();
  }, [
    selectedNodes,
    allNodes,
    focusNodes,
    hoveredNode,
    darkMode,
    fullscreen,
    nodeSizeMultiplier,
    labelColor,
    focusColor,
    surfaceColor,
    sigma,
    graph,
    secondaryLabels,
    onVisibleStatsChange,
  ]);
};
