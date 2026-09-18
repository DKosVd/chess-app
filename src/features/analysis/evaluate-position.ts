import {
  analyzePosition,
  isEngineSupported,
  type EngineEval,
} from '@/features/engine/engine-client';
import type { EnginePolicy } from '@/features/engine/policy';
import { cachedEvaluation, rememberEvaluation } from './eval-cache';


export async function evaluatePosition(
  fen: string,
  policy: EnginePolicy,
  budgetMs: number,
): Promise<EngineEval | null> {
  const cached = cachedEvaluation(fen, policy);
  if (cached) return cached;
  if (!isEngineSupported()) return null;

  const handle = analyzePosition({
    fen,
    limit: policy.limit,
    multiPv: policy.multiPv,
    threads: policy.threads,
    options: { Hash: policy.hashMb },
  });
  const timer = window.setTimeout(() => handle.cancel(), budgetMs);

  try {
    const evaluation = await handle.promise;
    if (!evaluation.complete) return null;
    
    
    rememberEvaluation(fen, policy, evaluation);
    return evaluation;
  } catch {
    
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}
