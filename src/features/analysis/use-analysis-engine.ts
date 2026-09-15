import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  analyzePosition,
  EngineUnsupportedError,
  isEngineSupported,
  type EngineEval,
  type EngineHandle,
  type EngineScore,
} from '@/features/engine/engine-client';
import { analysisPolicy, type EnginePolicy } from '@/features/engine/policy';
import { useAnalysisSettings, type AnalysisSettings } from './analysis-settings';
import { rememberEvaluation } from './eval-cache';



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

export interface AnalysisEngine {
  status: AnalysisEngineStatus;
  evaluation: EngineEval | null;
  
  score: EngineScore | null;
  settings: AnalysisSettings;
  
  settingsOpen: boolean;
  
  policy: EnginePolicy;
  
  stop: () => void;
  
  searchAgain: () => void;
  toggleEngine: () => void;
  toggleSettings: () => void;
  setSettings: (patch: Partial<AnalysisSettings>) => void;
}

export function useAnalysisEngine(fen: string): AnalysisEngine {
  const { settings, set, toggle } = useAnalysisSettings();
  const { enabled, movetimeMs, multiPv, hashMb } = settings;
  
  const policy = useMemo(
    () => analysisPolicy({ movetimeMs, multiPv, hashMb }),
    [movetimeMs, multiPv, hashMb],
  );
  const [status, setStatus] = useState<AnalysisEngineStatus>('off');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  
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
    
    
    const searchKey = `${fen}|${movetimeMs}|${multiPv}|${hashMb}`;
    
    const searchPolicy = analysisPolicy({ movetimeMs, multiPv, hashMb });

    const handle = analyzePosition({
      fen,
      limit: searchPolicy.limit,
      multiPv: searchPolicy.multiPv,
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
  }, [enabled, fen, movetimeMs, multiPv, hashMb, runId]);

  const stop = useCallback(() => handleRef.current?.cancel(), []);
  const searchAgain = useCallback(() => setRunId((prev) => prev + 1), []);
  const toggleSettings = useCallback(() => setSettingsOpen((prev) => !prev), []);

  return {
    status,
    evaluation,
    score: evaluation?.score ?? null,
    settings,
    settingsOpen,
    policy,
    stop,
    searchAgain,
    toggleEngine: toggle,
    toggleSettings,
    setSettings: set,
  };
}
