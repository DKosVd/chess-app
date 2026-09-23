import type { EngineEval, EngineScore } from '@/features/engine/uci';
import { BOSS_RESIGN_CP } from './constants';




export function bossMoveOf(evaluation: EngineEval): string | null {
  return evaluation.pv[0] ?? null;
}


export function bossResigns(score: EngineScore | null, cpLimit: number = BOSS_RESIGN_CP): boolean {
  if (score === null) return false;
  if (score.kind === 'mate') return score.value < 0;
  return score.value <= cpLimit;
}


export function thinkDelayMs(elapsedMs: number, minMs: number): number {
  return Math.max(0, minMs - Math.max(0, elapsedMs));
}
