/**
 * Formats a chart's play level the way the game shows it.
 *
 * @param playLevel - The integer play level.
 * @param isPlus - Whether the chart carries the plus marker; absent in regions
 * before game version 7.2.0.
 * @returns The level, followed by "+" when the chart carries the marker.
 */
export function formatPlayLevel(playLevel: number, isPlus?: boolean): string {
  return `${playLevel}${isPlus ? "+" : ""}`;
}
