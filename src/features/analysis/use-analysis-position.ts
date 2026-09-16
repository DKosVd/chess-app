import { useCallback, useEffect, useRef, useState } from 'react';
import { normalizeFen } from '@/features/board/chess-utils';
import { parsePgn, type PgnErrorId, type ParsedPgn } from '@/lib/pgn';
import { linkFits } from '@/lib/share-link';
import { STR } from '@/ui/strings';
import { ANALYSIS_START_FEN } from './constants';




export type PositionCopy = 'fen' | 'pgn' | 'link';

export interface AnalysisPosition {
  
  fenText: string;
  
  pgnText: string;
  setFenText: (value: string) => void;
  setPgnText: (value: string) => void;
  error: string | null;
  
  notices: string[];
  
  copiedNotice: string | null;
  
  isOpen: boolean;
  toggle: () => void;
  
  loadFen: () => void;
  
  loadPgn: () => void;
  
  loadStart: () => void;
  copyFen: () => void;
  copyPgn: () => void;
  copyLink: () => void;
}


const COPIED_FEEDBACK_MS = 2000;


const COPY_NOTICES: Record<PositionCopy, string> = {
  fen: STR.analysisBoard.copiedFen,
  pgn: STR.analysisBoard.copiedPgn,
  link: STR.analysisBoard.copiedLink,
};


const PGN_ERRORS: Record<PgnErrorId, string> = {
  empty: STR.analysisBoard.emptyPgn,
  invalid: STR.analysisBoard.invalidPgn,
  invalidFen: STR.analysisBoard.invalidPgnFen,
  illegalMove: STR.analysisBoard.illegalPgnMove,
};

export function useAnalysisPosition({
  fen,
  pgn,
  onLoadFen,
  onLoadLine,
  onCopyLink,
}: {
  
  fen: string;
  
  pgn: string;
  onLoadFen: (fen: string) => void;
  onLoadLine: (line: ParsedPgn) => void;
  
  onCopyLink: () => string;
}): AnalysisPosition {
  const [fenText, setFenTextValue] = useState('');
  const [pgnText, setPgnTextValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notices, setNotices] = useState<string[]>([]);
  const [copied, setCopied] = useState<PositionCopy | null>(null);
  const [isOpen, setIsOpen] = useState(true);
  const copiedTimer = useRef(0);

  
  useEffect(
    () => () => {
      window.clearTimeout(copiedTimer.current);
    },
    [],
  );

  
  const clearFeedback = useCallback(() => {
    setError(null);
    setNotices([]);
  }, []);

  const setFenText = useCallback(
    (value: string) => {
      setFenTextValue(value);
      clearFeedback();
    },
    [clearFeedback],
  );

  const setPgnText = useCallback(
    (value: string) => {
      setPgnTextValue(value);
      clearFeedback();
    },
    [clearFeedback],
  );

  const loadFen = useCallback(() => {
    const value = fenText.trim();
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
    setNotices([]);
    setFenTextValue(normalized);
    onLoadFen(normalized);
  }, [fenText, onLoadFen]);

  const loadPgn = useCallback(() => {
    const parsed = parsePgn(pgnText.trim());
    if (!parsed.ok) {
      setError(PGN_ERRORS[parsed.error]);
      setNotices([]);
      return;
    }

    const line = parsed.value;
    setError(null);
    
    setNotices([
      ...(line.droppedVariations > 0 ? [STR.analysisBoard.pgnVariationsDropped] : []),
      ...(line.games > 1 ? [STR.analysisBoard.pgnMultipleGames] : []),
    ]);
    setPgnTextValue(pgnText.trim());
    onLoadLine(line);
  }, [pgnText, onLoadLine]);

  const loadStart = useCallback(() => {
    setError(null);
    setNotices([]);
    setFenTextValue('');
    setPgnTextValue('');
    onLoadFen(ANALYSIS_START_FEN);
  }, [onLoadFen]);

  const copy = useCallback((what: PositionCopy, value: string) => {
    void (async () => {
      try {
        if (!navigator.clipboard) throw new Error('clipboard unavailable');
        await navigator.clipboard.writeText(value);
        setCopied(what);
        window.clearTimeout(copiedTimer.current);
        copiedTimer.current = window.setTimeout(() => setCopied(null), COPIED_FEEDBACK_MS);
      } catch {
        setError(STR.analysisBoard.copyFailed);
      }
    })();
  }, []);

  const copyFen = useCallback(() => copy('fen', fen), [copy, fen]);
  const copyPgn = useCallback(() => copy('pgn', pgn), [copy, pgn]);
  const copyLink = useCallback(() => {
    
    
    if (!linkFits(pgn)) {
      setError(STR.analysisBoard.linkTooLong);
      return;
    }
    copy('link', onCopyLink());
  }, [copy, onCopyLink, pgn]);

  const toggle = useCallback(() => setIsOpen((prev) => !prev), []);

  return {
    fenText,
    pgnText,
    setFenText,
    setPgnText,
    error,
    notices,
    copiedNotice: copied === null ? null : COPY_NOTICES[copied],
    isOpen,
    toggle,
    loadFen,
    loadPgn,
    loadStart,
    copyFen,
    copyPgn,
    copyLink,
  };
}
