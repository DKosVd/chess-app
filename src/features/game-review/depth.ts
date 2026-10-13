import { ENGINE_DEFAULT_THREADS } from '@/features/engine/constants';
import type { EnginePolicy } from '@/features/engine/utils/policy';




export type AnalysisDepth = 10 | 12 | 14 | 16 | 18 | 20;


export const DEPTH_VALUES: readonly AnalysisDepth[] = [10, 12, 14, 16, 18, 20];


export const DEFAULT_DEPTH: AnalysisDepth = 14;


export const POSITION_BUDGET_SHALLOW_MS = 30_000;
export const POSITION_BUDGET_MID_MS = 60_000;
export const POSITION_BUDGET_DEEP_MS = 120_000;


export function positionBudgetMs(depth: AnalysisDepth): number {
  if (depth <= 12) return POSITION_BUDGET_SHALLOW_MS;
  if (depth <= 16) return POSITION_BUDGET_MID_MS;
  return POSITION_BUDGET_DEEP_MS;
}


export function depthPolicy(depth: AnalysisDepth): EnginePolicy {
  return { limit: { depth }, multiPv: 1, hashMb: 16, threads: ENGINE_DEFAULT_THREADS };
}
