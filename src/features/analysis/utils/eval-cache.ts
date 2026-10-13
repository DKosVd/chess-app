import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { EngineBuildId } from '@/features/engine/constants';
import { activeEngineBuild, type EngineEval } from '@/features/engine/utils/engine-client';
import { policyKey, type EnginePolicy } from '@/features/engine/utils/policy';




export const EVAL_CACHE_LIMIT = 300;

interface EvalCacheState {
  
  evals: Map<string, EngineEval>;
  remember: (key: string, evaluation: EngineEval) => void;
}

export const useEvalCacheStore = create<EvalCacheState>()(
  devtools(
    (set) => ({
      evals: new Map(),
      remember: (key, evaluation) =>
        set((state) => {
          const evals = new Map(state.evals);
          
          evals.delete(key);
          evals.set(key, evaluation);
          
          const excess = evals.size - EVAL_CACHE_LIMIT;
          if (excess > 0) {
            for (const oldest of [...evals.keys()].slice(0, excess)) evals.delete(oldest);
          }
          return { evals };
        }),
    }),
    { name: 'analysis-eval-cache', enabled: import.meta.env.DEV },
  ),
);


export function fenKey(fen: string): string {
  return fen.split(' ').slice(0, 4).join(' ');
}


export function evalKey(
  fen: string,
  policy: EnginePolicy,
  buildId: EngineBuildId = activeEngineBuild().id,
): string {
  return `${fenKey(fen)}|${policyKey(policy)}|${buildId}`;
}


export function cachedEvaluation(fen: string, policy: EnginePolicy): EngineEval | null {
  return useEvalCacheStore.getState().evals.get(evalKey(fen, policy)) ?? null;
}


export function rememberEvaluation(
  fen: string,
  policy: EnginePolicy,
  evaluation: EngineEval,
): void {
  if (!evaluation.complete) return;
  useEvalCacheStore.getState().remember(evalKey(fen, policy), evaluation);
}
