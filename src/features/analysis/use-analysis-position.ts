import { useCallback, useEffect, useRef, useState } from 'react';
import { normalizeFen } from '@/features/board/chess-utils';
import { STR } from '@/ui/strings';
import { ANALYSIS_START_FEN } from './constants';


export interface AnalysisPosition {
  
  text: string;
  
  error: string | null;
  
  copied: boolean;
  
  isOpen: boolean;
  setText: (value: string) => void;
  toggle: () => void;
  
  load: () => void;
  
  loadStart: () => void;
  
  copyFen: () => void;
}


const COPIED_FEEDBACK_MS = 2000;

export function useAnalysisPosition({
  fen,
  onLoad,
}: {
  
  fen: string;
  onLoad: (fen: string) => void;
}): AnalysisPosition {
  const [text, setTextValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isOpen, setIsOpen] = useState(true);
  const copiedTimer = useRef(0);

  
  useEffect(
    () => () => {
      window.clearTimeout(copiedTimer.current);
    },
    [],
  );

  const setText = useCallback((value: string) => {
    setTextValue(value);
    setError(null);
  }, []);

  const load = useCallback(() => {
    const value = text.trim();
    if (!value) {
      setError(STR.analysisBoard.emptyInput);
      return;
    }
    const normalized = normalizeFen(value);
    if (!normalized) {
      setError(STR.analysisBoard.invalidFen);
      return;
    }
    setError(null);
    setTextValue(normalized);
    onLoad(normalized);
  }, [text, onLoad]);

  const loadStart = useCallback(() => {
    setError(null);
    setTextValue('');
    onLoad(ANALYSIS_START_FEN);
  }, [onLoad]);

  const copyFen = useCallback(() => {
    void (async () => {
      try {
        if (!navigator.clipboard) throw new Error('clipboard unavailable');
        await navigator.clipboard.writeText(fen);
        setCopied(true);
        window.clearTimeout(copiedTimer.current);
        copiedTimer.current = window.setTimeout(() => setCopied(false), COPIED_FEEDBACK_MS);
      } catch {
        setError(STR.analysisBoard.copyFailed);
      }
    })();
  }, [fen]);

  const toggle = useCallback(() => setIsOpen((prev) => !prev), []);

  return { text, error, copied, isOpen, setText, toggle, load, loadStart, copyFen };
}
