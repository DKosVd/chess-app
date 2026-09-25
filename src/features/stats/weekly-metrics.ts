


export interface WeeklyAttempts {
  positionsAttempted: number;
  independent: number;
  withError: number;
  withHelp: number;
}


function shareOf(part: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((Math.max(0, Math.min(part, total)) / total) * 100);
}


export function solvedPercent(w: WeeklyAttempts): number {
  return shareOf(w.independent + w.withError + w.withHelp, w.positionsAttempted);
}


export function independentPercent(w: WeeklyAttempts): number {
  return shareOf(w.independent, w.positionsAttempted);
}
