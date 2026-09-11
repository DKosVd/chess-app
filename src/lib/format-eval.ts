


export const MATE_SCORE_CP = 10000;


export function formatEvaluation(centipawns: number): string {
  if (Math.abs(centipawns) >= MATE_SCORE_CP) return centipawns > 0 ? '+#' : '-#';
  const value = centipawns / 100;
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}`;
}
