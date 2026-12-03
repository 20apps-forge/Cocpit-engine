/**
 * Build an SVG `<path>` `d` string from numeric `points` scaled into `width` x `height`.
 *
 * @param points - Numeric Y values in chronological order.
 * @param width - SVG viewport width.
 * @param height - SVG viewport height.
 * @param maxVal - Optional shared Y-axis maximum.
 * @returns SVG path string (empty string if fewer than 1 point).
 */
export function buildLinePath(
  points: number[],
  width: number,
  height: number,
  maxVal?: number,
): string {
  if (points.length === 0) {
    return "";
  }
  const padY = 12;
  const usableH = Math.max(1, height - padY * 2);
  const peak = Math.max(1, maxVal ?? Math.max(...points, 1));
  const stepX = points.length > 1 ? width / (points.length - 1) : 0;

  return points
    .map((val, idx) => {
      const x = Number((idx * stepX).toFixed(2));
      const ratio = Math.min(1, Math.max(0, val / peak));
      const y = Number((height - padY - ratio * usableH).toFixed(2));
      return `${idx === 0 ? "M" : "L"}${x} ${y}`;
    })
    .join(" ");
}
