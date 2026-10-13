import type { MoveLabel } from './classification';




export const ACCURACY_WEIGHT: Record<MoveLabel, number> = {
  brilliant: 100,
  great: 100,
  best: 100,
  excellent: 95,
  good: 85,
  inaccuracy: 60,
  mistake: 30,
  miss: 15,
  blunder: 0,
};


export function calcAccuracy(labels: readonly MoveLabel[]): number | null {
  if (labels.length === 0) return null;
  const sum = labels.reduce((total, label) => total + ACCURACY_WEIGHT[label], 0);
  return Math.round((sum / labels.length) * 10) / 10;
}
