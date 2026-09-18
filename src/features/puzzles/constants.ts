import type { PuzzleAngle } from '@/api/puzzles';
import { ROUTES } from '@/routes';


export const PUZZLE_ANGLES: readonly PuzzleAngle[] = ['mix', 'endgame'];


export const PUZZLES_HUB_HREF = ROUTES.trainingRoom;


export function parsePuzzleAngle(value: string | undefined): PuzzleAngle | null {
  if (!value) return null;
  const lower = value.toLowerCase();
  return (PUZZLE_ANGLES as readonly string[]).includes(lower) ? (lower as PuzzleAngle) : null;
}


export function puzzleRunHref(angle: PuzzleAngle): string {
  return ROUTES.puzzlesRun.replace(':angle', angle);
}


export function formatRatingDelta(delta: number | null | undefined): string {
  if (!delta) return '0';
  return delta > 0 ? `+${delta}` : `\u2212${Math.abs(delta)}`;
}
