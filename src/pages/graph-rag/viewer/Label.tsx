import type { GraphNode } from "../../../utils/graphRag/types";

export interface LabelBounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

interface LabelPositioning {
  framedGraphToViewport: (data: { x: number; y: number }) => {
    x: number;
    y: number;
  };
  scaleSize: (size: number) => number;
}

export const labelsOverlap = (a: LabelBounds, b: LabelBounds): boolean =>
  a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

// Match Sigma's default right-aligned node-label geometry: the label starts
// half a label size past the node edge (its 5px margin at the 10px base size).
export const getLabelBounds = (
  sigma: LabelPositioning,
  data: { x: number; y: number; size: number },
  label: string,
  labelSize: number
): LabelBounds => {
  const position = sigma.framedGraphToViewport(data);
  const nodeRadius = sigma.scaleSize(data.size);
  const width = Math.max(12, label.length * labelSize * 0.58);
  const left = position.x + nodeRadius + labelSize * 0.5;
  const top = position.y - labelSize * 0.72;
  return { left, right: left + width, top, bottom: top + labelSize * 1.15 };
};

export const getNodeLabel = (
  node: GraphNode,
  dataLabel?: string | null
): string => dataLabel || (node.type === "fact" ? node.statement : node.name);
