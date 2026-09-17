import type { PuzzleAngle } from '@/api/puzzles';


export const PUZZLE_ANGLES: readonly PuzzleAngle[] = ['mix', 'endgame'];


export function formatRatingDelta(delta: number | null | undefined): string {
  if (!delta) return '0';
  return delta > 0 ? `+${delta}` : `\u2212${Math.abs(delta)}`;
}
