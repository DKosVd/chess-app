import { useMemo } from 'react';
import { moveQualityFromPair } from '@/lib/eval-score';
import type { MoveQualityBand } from '@/lib/move-quality';
import type { MoveNode } from '@/lib/move-tree';
import { fenKey, useEvalCacheStore } from './eval-cache';


export function useAnalysisMoveQuality(
  nodes: readonly MoveNode[],
): Map<string, MoveQualityBand | null> {
  const evals = useEvalCacheStore((state) => state.evals);

  return useMemo(() => {
    const quality = new Map<string, MoveQualityBand | null>();
    for (const node of nodes) {
      quality.set(
        node.id,
        moveQualityFromPair(evals.get(fenKey(node.before)), evals.get(fenKey(node.after))),
      );
    }
    return quality;
  }, [nodes, evals]);
}
