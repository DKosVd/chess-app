import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  analyzePosition,
  EngineUnsupportedError,
  engineThreadChips,
  engineThreads,
  isEngineSupported,
  type EngineEval,
  type EngineHandle,
  type EngineScore,
} from '@/features/engine/utils/engine-client';
import type { EngineBuild, EngineNet } from '@/features/engine/constants';
import { analysisPolicy, type EnginePolicy } from '@/features/engine/utils/policy';
import { useEngineChoiceStore } from '@/features/engine/utils/engine-choice';
import { selectEngineNet } from '@/features/engine/utils/engine-client';
import {
  useAnalysisSettings,
  type AnalysisSettings,
} from '@/features/analysis/utils/analysis-settings';
import { rememberEvaluation } from '@/features/analysis/utils/eval-cache';
import { useEngineBuild } from './use-engine-build';



export type AnalysisEngineStatus =
  | 'off'
  | 'searching'
  | 'ready'
  
  | 'stopped'
  | 'unsupported'
  | 'error';


interface AnalysisResult {
  fen: string;
  evaluation: EngineEval;
}


export interface EngineThreads {
  
  chips: number[];
  
  value: number;
  
  available: boolean;
}

export interface AnalysisEngine {
  status: AnalysisEngineStatus;
  evaluation: EngineEval | null;
  
  score: EngineScore | null;
  settings: AnalysisSettings;
  
  build: EngineBuild;
  
  engineNet: EngineNet;
  
  setEngineNet: (net: EngineNet) => void;
  
  threads: EngineThreads;
  
  policy: EnginePolicy;
  
  stop: () => void;
  
  searchAgain: () => void;
  
  setEnabled: (enabled: boolean) => void;
  setSettings: (patch: Partial<AnalysisSettings>) => void;
}

export function useAnalysisEngine(fen: string): AnalysisEngine {
  const { settings, set } = useAnalysisSettings();
  const { enabled, movetimeMs, multiPv, hashMb, threads: requestedThreads } = settings;
  
  const build = useEngineBuild();
  
  const engineNet = useEngineChoiceStore((state) => state.net);
  
  const effectiveThreads = engineThreads(requestedThreads, build);
  
  const policy = useMemo(
    () => analysisPolicy({ movetimeMs, multiPv, hashMb, threads: effectiveThreads }),
    [movetimeMs, multiPv, hashMb, effectiveThreads],
  );
  const [status, setStatus] = useState<AnalysisEngineStatus>('off');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  
  const handleRef = useRef<EngineHandle | null>(null);
  
  const [runId, setRunId] = useState(0);
  
  const retriedKey = useRef<string | null>(null);
  
  const shown = useDeferredValue(result);
  
  
  const evaluation = shown && shown.fen === fen ? shown.evaluation : null;

  useEffect(() => {
    if (!enabled) {
      setStatus('off');
      setResult(null);
      return;
    }
    if (!isEngineSupported()) {
      setStatus('unsupported');
      setResult(null);
      return;
    }

    let cancelled = false;
    setStatus('searching');
    
    
    
    
    const searchKey = `${fen}|${movetimeMs}|${multiPv}|${hashMb}|${effectiveThreads}|${build.id}`;
    
    const searchPolicy = analysisPolicy({
      movetimeMs,
      multiPv,
      hashMb,
      threads: effectiveThreads,
    });

    const handle = analyzePosition({
      fen,
      limit: searchPolicy.limit,
      multiPv: searchPolicy.multiPv,
      threads: searchPolicy.threads,
      options: { Hash: searchPolicy.hashMb },
      onProgress: (next) => {
        if (!cancelled) setResult({ fen, evaluation: next });
      },
    });
    handleRef.current = handle;

    void handle.promise
      .then((next) => {
        if (cancelled) return;
        setResult({ fen, evaluation: next });
        
        
        setStatus(next.complete ? 'ready' : 'stopped');
        if (next.complete) retriedKey.current = null;
        
        
        
        rememberEvaluation(fen, searchPolicy, next);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        if (error instanceof EngineUnsupportedError) {
          setStatus('unsupported');
          return;
        }
        
        
        if (retriedKey.current !== searchKey) {
          retriedKey.current = searchKey;
          setRunId((prev) => prev + 1);
          return;
        }
        setStatus('error');
      });

    return () => {
      cancelled = true;
      if (handleRef.current === handle) handleRef.current = null;
      handle.cancel();
    };
  }, [enabled, fen, movetimeMs, multiPv, hashMb, effectiveThreads, build.id, runId]);

  const stop = useCallback(() => handleRef.current?.cancel(), []);
  const searchAgain = useCallback(() => setRunId((prev) => prev + 1), []);
  const setEnabled = useCallback((enabled: boolean) => set({ enabled }), [set]);

  return {
    status,
    evaluation,
    score: evaluation?.score ?? null,
    settings,
    build,
    engineNet,
    setEngineNet: selectEngineNet,
    threads: {
      chips: engineThreadChips(),
      value: effectiveThreads,
      available: build.threads,
    },
    policy,
    stop,
    searchAgain,
    setEnabled,
    setSettings: set,
  };
}
