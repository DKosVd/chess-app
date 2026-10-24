import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { MoveListToken } from '@/lib/move-tree';
import { play } from '@/features/board/utils/chess-utils';
import type { BoardArrow } from '@/features/board/components/interactive-board';
import { markupArrows, markupSquareStyles } from '@/features/board/utils/markup-styles';
import { lastMoveOfUci, type LastMove } from '@/features/board/utils/move-targets';
import { historyStepId, plyOfStepId, sequenceTokens } from '@/features/board/utils/sequence-tokens';
import { useHistoryKeyboard } from '@/features/board/hooks/use-history-keyboard';
import type { CourseLine } from '@/features/catalog/utils/course-line';




export interface LineTrainingView {
  
  fen: string;
  
  currentId: string | null;
  
  ply: number;
  
  finished: boolean;
}


export interface LineReaderNav {
  canPrev: boolean;
  canNext: boolean;
  toStart: () => void;
  toPrev: () => void;
  toNext: () => void;
  toEnd: () => void;
  
  ply: number;
}


export interface LineView {
  
  reading: boolean;
  
  listVisible: boolean;
  
  toggle: () => void;
  
  fen: string;
  
  lastMove: LastMove | null;
  
  currentId: string | null;
  
  tokens: MoveListToken[];
  
  onJump: ((nodeId: string) => void) | undefined;
  
  nav: LineReaderNav | null;
  
  interactive: boolean;
  
  arrows: BoardArrow[];
  
  squareStyles: Record<string, CSSProperties>;
}


const NO_TOKENS: MoveListToken[] = [];

const NO_ARROWS: BoardArrow[] = [];
const NO_STYLES: Record<string, CSSProperties> = {};

export function useLineView(
  line: CourseLine,
  training: LineTrainingView,
  
  options: { showList?: boolean } = {},
): LineView {
  const finished = training.finished;
  
  const tokens = useMemo(
    () =>
      sequenceTokens(
        line.fen,
        
        line.plies,
        line.plies.map((ply) => ({
          ...(ply.comment ? { comment: ply.comment } : {}),
          ...(ply.beforeComment ? { beforeComment: ply.beforeComment } : {}),
          ...(ply.glyph ? { glyph: ply.glyph } : {}),
          ...(ply.evaluation ? { evaluation: ply.evaluation } : {}),
          ...(ply.evalCp !== undefined ? { evalCp: ply.evalCp } : {}),
        })),
      ),
    [line],
  );

  
  const [readPly, setReadPly] = useState<number | null>(null);

  
  
  
  const totalRef = useRef(line.plies.length);
  totalRef.current = line.plies.length;
  const trainingPlyRef = useRef(training.ply);
  trainingPlyRef.current = training.ply;

  
  const showListByDefault = options.showList === true;
  const [listHidden, setListHidden] = useState(false);

  
  const [autoOpened, setAutoOpened] = useState(false);
  useEffect(() => {
    if (!finished) {
      setAutoOpened(false);
      setReadPly(null);
      return;
    }
    if (autoOpened) return;
    setAutoOpened(true);
    setReadPly(trainingPlyRef.current);
  }, [finished, autoOpened]);

  
  const readPlyRef = useRef(readPly);
  readPlyRef.current = readPly;

  const toggle = useCallback(() => {
    
    if (readPlyRef.current !== null) {
      setReadPly(null);
      return;
    }
    
    if (showListByDefault) {
      setListHidden((prev) => !prev);
      return;
    }
    
    setReadPly(trainingPlyRef.current);
  }, [showListByDefault]);

  
  const show = useCallback((ply: number) => {
    setReadPly(Math.max(0, Math.min(totalRef.current, ply)));
  }, []);

  const toStart = useCallback(() => show(0), [show]);
  const toEnd = useCallback(() => show(totalRef.current), [show]);
  const toPrev = useCallback(() => {
    setReadPly((prev) => (prev === null ? prev : Math.max(0, prev - 1)));
  }, []);
  const toNext = useCallback(() => {
    setReadPly((prev) => (prev === null ? prev : Math.min(totalRef.current, prev + 1)));
  }, []);

  
  
  useHistoryKeyboard({ toStart, toPrev, toNext, toEnd }, readPly !== null);

  
  const readFen = useMemo(() => {
    if (readPly === null) return null;
    let fen = line.fen;
    for (let i = 0; i < readPly; i += 1) {
      const next = play(fen, line.plies[i].uci);
      if (!next) break;
      fen = next.fen;
    }
    return fen;
  }, [line, readPly]);

  
  const jumpTo = useCallback(
    (nodeId: string) => {
      const ply = plyOfStepId(nodeId);
      if (Number.isFinite(ply)) show(ply);
    },
    [show],
  );

  
  const markup = readPly !== null && readPly > 0 ? line.plies[readPly - 1]?.markup : undefined;
  const arrows = useMemo(() => (markup ? markupArrows(markup) : NO_ARROWS), [markup]);
  const squareStyles = useMemo(() => (markup ? markupSquareStyles(markup) : NO_STYLES), [markup]);

  
  const listVisible = readPly !== null || (showListByDefault && !listHidden);

  if (readPly === null || readFen === null) {
    return {
      reading: false,
      listVisible,
      toggle,
      fen: training.fen,
      lastMove: null,
      currentId: training.currentId,
      tokens: listVisible ? tokens : NO_TOKENS,
      onJump: undefined,
      nav: null,
      interactive: true,
      arrows: NO_ARROWS,
      squareStyles: NO_STYLES,
    };
  }

  return {
    reading: true,
    listVisible,
    toggle,
    fen: readFen,
    
    
    lastMove: readPly > 0 ? lastMoveOfUci(line.plies[readPly - 1].uci) : null,
    currentId: readPly > 0 ? historyStepId(readPly) : null,
    tokens,
    onJump: jumpTo,
    arrows,
    squareStyles,
    nav: {
      canPrev: readPly > 0,
      canNext: readPly < line.plies.length,
      toStart,
      toPrev,
      toNext,
      toEnd,
      ply: readPly,
    },
    interactive: false,
  };
}
