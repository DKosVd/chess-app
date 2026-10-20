import { useCallback, useEffect, useRef, useState } from 'react';
import { normalizeFen } from '@/features/board/utils/chess-utils';
import { copyToClipboard } from '@/lib/clipboard';
import { parsePgn, type PgnErrorId, type ParsedPgn } from '@/lib/pgn';
import { linkFits } from '@/lib/share-link';
import { STR } from '@/ui/strings';
import { ANALYSIS_START_FEN } from '@/features/analysis/constants';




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
  
  loadFen: (text?: string) => void;
  
  loadPgn: (text?: string) => void;
  
  loadPgnFile: (file: File) => void;
  
  loadStart: () => void;
  copyFen: () => void;
  copyPgn: () => void;
  copyLink: () => void;
}


const COPIED_FEEDBACK_MS = 2000;


const PGN_FILE_MAX_BYTES = 2 * 1024 * 1024;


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
  
  const [fenDraft, setFenDraft] = useState<string | null>(null);
  const [pgnDraft, setPgnDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notices, setNotices] = useState<string[]>([]);
  const [copied, setCopied] = useState<PositionCopy | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const copiedTimer = useRef(0);

  const fenText = fenDraft ?? fen;
  const pgnText = pgnDraft ?? pgn;

  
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
      setFenDraft(value);
      clearFeedback();
    },
    [clearFeedback],
  );

  const setPgnText = useCallback(
    (value: string) => {
      setPgnDraft(value);
      clearFeedback();
    },
    [clearFeedback],
  );

  
  const loadFen = useCallback(
    (text?: string) => {
      if (text !== undefined) setFenDraft(text);
      const value = (text ?? fenText).trim();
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
      
      setFenDraft(null);
      onLoadFen(normalized);
    },
    [fenText, onLoadFen],
  );

  
  const applyPgn = useCallback(
    (text: string) => {
      const parsed = parsePgn(text.trim());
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
      
      setPgnDraft(null);
      onLoadLine(line);
    },
    [onLoadLine],
  );

  const loadPgn = useCallback(
    (text?: string) => {
      
      if (text !== undefined) setPgnDraft(text);
      applyPgn(text ?? pgnText);
    },
    [applyPgn, pgnText],
  );

  const loadPgnFile = useCallback(
    (file: File) => {
      
      
      
      if (file.size > PGN_FILE_MAX_BYTES) {
        setError(STR.analysisBoard.pgnFileTooBig);
        setNotices([]);
        setIsOpen(true);
        return;
      }
      void (async () => {
        try {
          const text = await file.text();
          applyPgn(text);
        } catch {
          setError(STR.analysisBoard.pgnFileUnreadable);
          setNotices([]);
          setIsOpen(true);
        }
      })();
    },
    [applyPgn],
  );

  const loadStart = useCallback(() => {
    setError(null);
    setNotices([]);
    
    
    setFenDraft(null);
    setPgnDraft(null);
    onLoadFen(ANALYSIS_START_FEN);
  }, [onLoadFen]);

  const copy = useCallback((what: PositionCopy, value: string) => {
    void (async () => {
      try {
        
        
        await copyToClipboard(value);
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
    loadPgnFile,
    loadStart,
    copyFen,
    copyPgn,
    copyLink,
  };
}
