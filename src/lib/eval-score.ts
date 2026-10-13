import type { EngineEval, EngineScore } from '@/features/engine/utils/engine-client';
import { moveQualityOf, type MoveQualityBand } from './move-quality.ts';
import { MATE_SCORE_CP } from './format-eval.ts';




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


export function whitePovCp(score: EngineScore | null, turn: 'w' | 'b'): number | null {
  const cp = scoreToCp(score);
  if (cp === null) return null;
  return turn === 'w' ? cp : -cp;
}


const BAR_CP_LIMIT = 1000;


export function whiteWinPercent(cp: number): number {
  const bounded = Math.max(-BAR_CP_LIMIT, Math.min(BAR_CP_LIMIT, cp));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * bounded)) - 1);
}


export function moveQualityFromPair(
  before: EngineEval | null | undefined,
  after: EngineEval | null | undefined,
): MoveQualityBand | null {
  if (!before?.complete || !after?.complete) return null;
  return moveQualityOf(lossVsRootCp(scoreToCp(before.score), evalAfterMoveCp(after)));
}
