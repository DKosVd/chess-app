import { ENGINE_DEFAULT_THREADS } from '@/features/engine/constants';
import type { EnginePolicy } from '@/features/engine/policy';




export type AnalysisDepth = 10 | 12 | 14 | 16 | 18 | 20;


export const DEPTH_VALUES: readonly AnalysisDepth[] = [10, 12, 14, 16, 18, 20];


export const DEFAULT_DEPTH: AnalysisDepth = 14;


export const POSITION_BUDGET_MS = 30_000;


export function depthPolicy(depth: AnalysisDepth): EnginePolicy {
  return { limit: { depth }, multiPv: 1, hashMb: 16, threads: ENGINE_DEFAULT_THREADS };
}
