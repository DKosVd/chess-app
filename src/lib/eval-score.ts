import type { EngineEval, EngineScore } from '@/features/engine/engine-client';
import { MATE_SCORE_CP } from '@/lib/format-eval';




export function scoreToCp(score: EngineScore | null): number | null {
  if (!score) return null;
  if (score.kind === 'cp') return score.value;
  return score.value > 0 ? MATE_SCORE_CP : -MATE_SCORE_CP;
}


export function evalAfterMoveCp(evaluation: EngineEval): number | null {
  const cp = scoreToCp(evaluation.score);
  return cp === null ? null : -cp;
}


export function lossVsRootCp(rootCp: number | null, afterCp: number | null): number | null {
  if (rootCp === null || afterCp === null) return null;
  return Math.max(0, rootCp - afterCp);
}
