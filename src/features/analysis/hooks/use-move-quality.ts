import { useMemo } from 'react';
import type { EnginePolicy } from '@/features/engine/utils/policy';
import { moveQualityFromPair } from '@/lib/eval-score';
import type { MoveQualityBand } from '@/lib/move-quality';
import type { MoveNode } from '@/lib/move-tree';
import { evalKey, useEvalCacheStore } from '@/features/analysis/utils/eval-cache';


export function useAnalysisMoveQuality(
  nodes: readonly MoveNode[],
  policy: EnginePolicy,
): Map<string, MoveQualityBand | null> {
  const evals = useEvalCacheStore((state) => state.evals);

  return useMemo(() => {
    const quality = new Map<string, MoveQualityBand | null>();
    for (const node of nodes) {
      quality.set(
        node.id,
        moveQualityFromPair(
          evals.get(evalKey(node.before, policy)),
          evals.get(evalKey(node.after, policy)),
        ),
      );
    }
    return quality;
  }, [nodes, evals, policy]);
}
