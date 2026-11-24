
export const STICKY_TOP_GAP = 24;


export function stickyTopFor(
  viewportHeight: number,
  panelHeight: number,
  gap = STICKY_TOP_GAP,
): number {
  if (viewportHeight <= 0 || panelHeight <= 0) return gap;
  return Math.min(gap, viewportHeight - panelHeight - gap);
}
