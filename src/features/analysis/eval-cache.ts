import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { EngineEval } from '@/features/engine/engine-client';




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


export function cachedEvaluation(fen: string): EngineEval | null {
  return useEvalCacheStore.getState().evals.get(fenKey(fen)) ?? null;
}


export function rememberEvaluation(fen: string, evaluation: EngineEval): void {
  if (!evaluation.complete) return;
  useEvalCacheStore.getState().remember(fenKey(fen), evaluation);
}
