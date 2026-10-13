import { queryOptions } from '@tanstack/react-query';
import { puzzlesApi } from '@/api/puzzles';
import { poolKey, poolRequest, type PuzzlePool } from '@/features/puzzles/constants';


export const puzzleKeys = {
  next: (pool: string, round: number) => ['puzzles', 'next', pool, round] as const,
  catalog: () => ['puzzles', 'catalog'] as const,
};


export function nextPuzzleQueryOptions(pool: PuzzlePool, round: number) {
  const { angle, filter } = poolRequest(pool);
  return queryOptions({
    queryKey: puzzleKeys.next(poolKey(pool), round),
    queryFn: () => puzzlesApi.next(angle, filter),
    retry: false,
    staleTime: Infinity,
  });
}


export function puzzleCatalogQueryOptions() {
  return queryOptions({
    queryKey: puzzleKeys.catalog(),
    queryFn: () => puzzlesApi.catalog(),
    retry: false,
    staleTime: 10 * 60 * 1000,
  });
}
