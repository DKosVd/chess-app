import { useCallback, useDeferredValue, useEffect, useState } from 'react';
import {
  analyzePosition,
  EngineUnsupportedError,
  isEngineSupported,
  type EngineEval,
  type EngineScore,
} from '@/features/engine/engine-client';
import { useAnalysisSettings, type AnalysisSettings } from './analysis-settings';
import { rememberEvaluation } from './eval-cache';



export type AnalysisEngineStatus = 'off' | 'searching' | 'ready' | 'unsupported' | 'error';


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
  toggleEngine: () => void;
  toggleSettings: () => void;
  setSettings: (patch: Partial<AnalysisSettings>) => void;
}

export function useAnalysisEngine(fen: string): AnalysisEngine {
  const { settings, set, toggle } = useAnalysisSettings();
  const { enabled, movetimeMs, multiPv, hashMb } = settings;
  const [status, setStatus] = useState<AnalysisEngineStatus>('off');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  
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
    
    

    const handle = analyzePosition({
      fen,
      limit: { movetime: movetimeMs },
      multiPv,
      options: { Hash: hashMb },
      onProgress: (next) => {
        if (!cancelled) setResult({ fen, evaluation: next });
      },
    });

    void handle.promise
      .then((next) => {
        if (cancelled) return;
        setResult({ fen, evaluation: next });
        setStatus('ready');
        
        
        rememberEvaluation(fen, next);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setStatus(error instanceof EngineUnsupportedError ? 'unsupported' : 'error');
      });

    return () => {
      cancelled = true;
      handle.cancel();
    };
  }, [enabled, fen, movetimeMs, multiPv, hashMb]);

  const toggleSettings = useCallback(() => setSettingsOpen((prev) => !prev), []);

  return {
    status,
    evaluation,
    score: evaluation?.score ?? null,
    settings,
    settingsOpen,
    toggleEngine: toggle,
    toggleSettings,
    setSettings: set,
  };
}
