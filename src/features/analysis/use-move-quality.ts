import { useMemo } from 'react';
import { moveQualityFromPair } from '@/lib/eval-score';
import type { MoveQualityBand } from '@/lib/move-quality';
import { fenKey, useEvalCacheStore } from './eval-cache';
import type { AnalysisMove } from './use-analysis-game';


export function useAnalysisMoveQuality(moves: readonly AnalysisMove[]): (MoveQualityBand | null)[] {
  const evals = useEvalCacheStore((state) => state.evals);

  return useMemo(
    () =>
      moves.map((move) =>
        moveQualityFromPair(evals.get(fenKey(move.before)), evals.get(fenKey(move.after))),
      ),
    [moves, evals],
  );
}
