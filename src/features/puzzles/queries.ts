import { queryOptions } from '@tanstack/react-query';
import { puzzlesApi, type PuzzleAngle } from '@/api/puzzles';


export const puzzleKeys = {
  next: (angle: PuzzleAngle, round: number) => ['puzzles', 'next', angle, round] as const,
};


export function nextPuzzleQueryOptions(angle: PuzzleAngle, round: number) {
  return queryOptions({
    queryKey: puzzleKeys.next(angle, round),
    queryFn: () => puzzlesApi.next(angle),
    retry: false,
    staleTime: Infinity,
  });
}
