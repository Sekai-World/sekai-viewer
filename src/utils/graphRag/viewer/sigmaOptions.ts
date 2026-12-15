import { useSigma } from "@react-sigma/core";
import { DEFAULT_STYLES } from "sigma";
import { extremityArrow } from "sigma/rendering";
import type { SigmaOptions } from "sigma/types";

type Attributes = Record<string, unknown>;

/** What the viewer computes for one node from the current focus, hover and filters. */
export interface NodeAppearance {
  color: string;
  size: number;
  label: string;
  labelColor: string;
  hidden: boolean;
  /** Always show the label, regardless of label-grid density. */
  forceLabel: boolean;
  /** Selected or hovered: lift the node and draw its label on a backdrop. */
  focused: boolean;
  iconOpacity: number;
  focusColor: string;
  surfaceColor: string;
}

export interface EdgeAppearance {
  color: string;
  size: number;
  hidden: boolean;
}

export interface GraphNodeState {
  appearance: NodeAppearance | null;
}

export interface GraphEdgeState {
  appearance: EdgeAppearance | null;
}

const BASE_LABEL_SIZE = 10;

/** On-screen label size for a camera ratio: grows when zooming in, within 7-15px. */
export const getZoomLabelSize = (cameraRatio: number): number =>
  Math.max(7, Math.min(15, BASE_LABEL_SIZE / Math.sqrt(cameraRatio)));

const isShown = (appearance: { hidden: boolean } | null): boolean =>
  appearance !== null && !appearance.hidden;

const getLabelVisibility = (
  appearance: NodeAppearance | null
): "auto" | "visible" | "hidden" => {
  if (!isShown(appearance)) return "hidden";
  return appearance!.forceLabel ? "visible" : "auto";
};

export const useGraphSigma = () =>
  useSigma<
    Attributes,
    Attributes,
    Attributes,
    GraphNodeState,
    GraphEdgeState
  >();

export const GRAPH_SIGMA_OPTIONS: SigmaOptions<
  Attributes,
  Attributes,
  Attributes,
  GraphNodeState,
  GraphEdgeState
> = {
  settings: {
    renderEdgeLabels: false,
    itemSizesReference: "positions",
    labelDensity: 0.5,
    labelGridCellSize: 120,
    labelRenderedSizeThreshold: 6,
    // Sigma 4 rotates the camera on right-drag by default; the viewer never did.
    enableCameraMouseRotation: false,
  },
  primitives: {
    nodes: {
      label: {
        font: { family: "Arial", weight: "normal" },
        // Sigma divides the label size by this ratio at each zoom level.
        zoomToLabelSizeRatioFunction: (ratio) =>
          BASE_LABEL_SIZE / getZoomLabelSize(ratio),
      },
    },
    edges: {
      // Sigma 3's arrow-head proportions.
      extremities: [extremityArrow({ lengthRatio: 2.5, widthRatio: 2 })],
      defaultHead: "arrow",
    },
  },
  customNodeState: { appearance: null },
  customEdgeState: { appearance: null },
  styles: {
    nodes: [
      DEFAULT_STYLES.nodes,
      {
        labelSize: BASE_LABEL_SIZE,
        labelFont: "Arial",
        // Until useGraphAppearance styles a freshly loaded graph, show nothing
        // rather than one frame of unstyled nodes.
        visibility: (_attributes, state) =>
          isShown(state.appearance) ? "visible" : "hidden",
        labelVisibility: (_attributes, state) =>
          getLabelVisibility(state.appearance),
        color: (attributes, state) =>
          state.appearance?.color ?? String(attributes.color),
        size: (attributes, state) =>
          state.appearance?.size ?? Number(attributes.size),
        label: (_attributes, state) => state.appearance?.label ?? "",
        labelColor: (_attributes, state) =>
          state.appearance?.labelColor ?? "#000",
        depth: (_attributes, state) =>
          state.appearance?.focused ? "topNodes" : "nodes",
        backdropVisibility: (_attributes, state) =>
          state.appearance?.focused ? "visible" : "hidden",
        backdropColor: (_attributes, state) =>
          state.appearance?.surfaceColor ?? "#fff",
        backdropBorderColor: (_attributes, state) =>
          state.appearance?.focusColor ?? "#fff",
        backdropShadowColor: (_attributes, state) =>
          state.appearance?.color ?? "#fff",
        // Wrap only the label, so the pill does not cover nearby edges.
        backdropArea: "label",
        backdropBorderWidth: 1.5,
        backdropShadowBlur: 8,
        backdropPadding: 4,
        // Sigma's rounded box breaks once the radius exceeds its half-height;
        // 7px stays below it at every zoom-dependent label size.
        backdropCornerRadius: 7,
      },
    ],
    edges: [
      DEFAULT_STYLES.edges,
      {
        visibility: (_attributes, state) =>
          isShown(state.appearance) ? "visible" : "hidden",
        color: (attributes, state) =>
          state.appearance?.color ?? String(attributes.color),
        // Sigma 3 drew edges twice as wide as their size; keep that width.
        size: (attributes, state) =>
          (state.appearance?.size ?? Number(attributes.size)) * 2,
      },
    ],
  },
};
