import type { EngineEval } from '@/features/engine/utils/uci';


export function bossMoveOf(evaluation: EngineEval): string | null {
  return evaluation.pv[0] ?? null;
}


export function thinkDelayMs(elapsedMs: number, minMs: number): number {
  return Math.max(0, minMs - Math.max(0, elapsedMs));
}
