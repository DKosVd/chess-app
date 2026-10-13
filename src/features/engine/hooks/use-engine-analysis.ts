import { useEffect, useState } from 'react';
import {
  analyzePosition,
  EngineUnsupportedError,
  isEngineSupported,
  type EngineEval,
} from '@/features/engine/utils/engine-client';
import { VERDICT_POLICY } from '@/features/engine/utils/policy';

export type EngineAnalysisStatus = 'idle' | 'loading' | 'ready' | 'unsupported' | 'error';


export function useEngineAnalysis(fen: string | null) {
  const [status, setStatus] = useState<EngineAnalysisStatus>('idle');
  const [evaluation, setEvaluation] = useState<EngineEval | null>(null);

  useEffect(() => {
    if (!fen) {
      setStatus('idle');
      setEvaluation(null);
      return;
    }
    if (!isEngineSupported()) {
      setStatus('unsupported');
      setEvaluation(null);
      return;
    }

    let cancelled = false;
    setStatus('loading');
    setEvaluation(null);

    const handle = analyzePosition({
      fen,
      
      
      limit: VERDICT_POLICY.limit,
      multiPv: VERDICT_POLICY.multiPv,
      threads: VERDICT_POLICY.threads,
      options: { Hash: VERDICT_POLICY.hashMb },
      onProgress: (ev) => {
        if (!cancelled) setEvaluation(ev);
      },
    });

    void handle.promise
      .then((ev) => {
        if (cancelled) return;
        setEvaluation(ev);
        setStatus('ready');
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setStatus(err instanceof EngineUnsupportedError ? 'unsupported' : 'error');
      });

    return () => {
      cancelled = true;
      handle.cancel();
    };
  }, [fen]);

  return { status, evaluation };
}
