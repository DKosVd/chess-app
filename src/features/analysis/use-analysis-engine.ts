import { useCallback, useDeferredValue, useEffect, useState } from 'react';
import {
  analyzePosition,
  EngineUnsupportedError,
  isEngineSupported,
  type EngineEval,
  type EngineScore,
} from '@/features/engine/engine-client';
import { useAnalysisSettings, type AnalysisSettings } from './analysis-settings';



export type AnalysisEngineStatus = 'off' | 'searching' | 'ready' | 'unsupported' | 'error';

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
  const [evaluation, setEvaluation] = useState<EngineEval | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  
  const shown = useDeferredValue(evaluation);

  useEffect(() => {
    if (!enabled) {
      setStatus('off');
      setEvaluation(null);
      return;
    }
    if (!isEngineSupported()) {
      setStatus('unsupported');
      setEvaluation(null);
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
        if (!cancelled) setEvaluation(next);
      },
    });

    void handle.promise
      .then((next) => {
        if (cancelled) return;
        setEvaluation(next);
        setStatus('ready');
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
    evaluation: shown,
    score: shown?.score ?? null,
    settings,
    settingsOpen,
    toggleEngine: toggle,
    toggleSettings,
    setSettings: set,
  };
}
