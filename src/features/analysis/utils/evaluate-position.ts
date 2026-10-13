import {
  analyzePosition,
  isEngineSupported,
  type EngineEval,
} from '@/features/engine/utils/engine-client';
import { UCI_LIMIT_GRACE_MS } from '@/features/engine/utils/uci';
import type { EnginePolicy } from '@/features/engine/utils/policy';
import { cachedEvaluation, rememberEvaluation } from './eval-cache';


export async function evaluatePosition(
  fen: string,
  policy: EnginePolicy,
  budgetMs: number,
  
  signal?: AbortSignal,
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
    
    
    safetyTimeoutMs: budgetMs + UCI_LIMIT_GRACE_MS,
  });
  const timer = window.setTimeout(() => handle.cancel(), budgetMs);
  const onAbort = (): void => handle.cancel();
  signal?.addEventListener('abort', onAbort);

  try {
    const evaluation = await handle.promise;
    if (!evaluation.complete) return null;
    
    
    rememberEvaluation(fen, policy, evaluation);
    return evaluation;
  } catch {
    
    return null;
  } finally {
    window.clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}
