import { useCallback, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DEFAULT_POSITION } from 'chess.js';
import type { CourseExplorerMove } from '@/api/catalog';
import type { BoardArrow } from '@/features/board/components/interactive-board';
import { useChessGame } from '@/features/board/hooks/use-chess-game';
import { useBoardInput } from '@/features/board/hooks/use-board-input';
import { useBoardFlip } from '@/features/board/hooks/use-board-flip';
import { turnOf } from '@/features/board/utils/chess-utils';
import { useAnalysisEngine } from '@/features/analysis/hooks/use-analysis-engine';
import { useBoardLook } from '@/features/board-prefs/hooks/use-board-look';
import { useBoardPrefs } from '@/features/board-prefs/hooks/use-board-prefs';
import { courseExplorerQueryOptions } from '@/features/catalog/api/queries';
import { arrowOfBookMove } from '@/features/catalog/utils/book-arrow';
import { usePlayedHistory } from '@/features/session/hooks/use-played-history';
import type { MoveRecord } from '@/features/session/utils/position-solver';



export interface CourseExplorerView {
  
  fen: string;
  turn: 'w' | 'b';
  
  viewing: boolean;
  
  lastMove: ReturnType<typeof usePlayedHistory>['lastMove'];
  
  history: ReturnType<typeof usePlayedHistory>;
  flip: { flipped: boolean; flip: () => void };
  showNotation: boolean;
  look: ReturnType<typeof useBoardLook>;
  input: ReturnType<typeof useBoardInput>;
  
  book: {
    moves: CourseExplorerMove[];
    lineCount: number;
    isLoading: boolean;
    isError: boolean;
    refetch: () => void;
  };
  
  bookOpen: boolean;
  toggleBook: () => void;
  
  arrows: BoardArrow[];
  
  hoverMove: (move: CourseExplorerMove) => void;
  
  clearHover: () => void;
  
  playBookMove: (move: CourseExplorerMove) => void;
  
  playUci: (uci: string) => void;
  
  engine: ReturnType<typeof useAnalysisEngine>;
  
  shownTurn: 'w' | 'b';
}

export function useCourseExplorer(courseId: string | undefined): CourseExplorerView {
  const game = useChessGame(DEFAULT_POSITION);
  
  const records = useMemo<MoveRecord[]>(
    () =>
      game.moveHistory.map((move) => ({
        san: move.san,
        color: move.color,
        uci: `${move.from}${move.to}${move.promotion ?? ''}`,
      })),
    
    [game.fen],
  );
  
  
  const history = usePlayedHistory(DEFAULT_POSITION, game.fen, records);
  const flip = useBoardFlip();
  const { prefs } = useBoardPrefs();
  const look = useBoardLook();
  
  const [bookOpen, setBookOpen] = useState(true);
  
  const [hoveredUci, setHoveredUci] = useState<string | null>(null);

  
  const branchFromShown = useCallback(() => {
    if (!history.viewing) return;
    game.truncateTo(history.ply ?? 0);
    history.toEnd();
  }, [game, history]);

  
  
  
  
  
  
  
  const input = useBoardInput({
    fen: history.fen,
    onMove: (from, to, promotion) => {
      branchFromShown();
      return game.play(`${from}${to}${promotion ?? ''}`) !== null;
    },
  });

  
  
  const query = useQuery(courseExplorerQueryOptions(courseId, history.fen));

  
  const engine = useAnalysisEngine(history.fen);

  
  const arrows = useMemo<BoardArrow[]>(() => {
    if (!hoveredUci) return [];
    const arrow = arrowOfBookMove(hoveredUci);
    return arrow ? [arrow] : [];
  }, [hoveredUci]);

  const playBookMove = useCallback(
    (move: CourseExplorerMove) => {
      
      setHoveredUci(null);
      branchFromShown();
      game.play(move.uci);
    },
    [game, branchFromShown],
  );

  
  const playUci = useCallback(
    (uci: string) => {
      setHoveredUci(null);
      branchFromShown();
      game.play(uci);
    },
    [game, branchFromShown],
  );

  const hoverMove = useCallback((move: CourseExplorerMove) => setHoveredUci(move.uci), []);
  const clearHover = useCallback(() => setHoveredUci(null), []);
  const toggleBook = useCallback(() => {
    
    setHoveredUci(null);
    setBookOpen((previous) => !previous);
  }, []);

  return {
    fen: history.fen,
    turn: game.turn,
    viewing: history.viewing,
    lastMove: history.lastMove,
    history,
    flip,
    showNotation: prefs.showNotation,
    look,
    input,
    book: {
      moves: query.data?.moves ?? [],
      lineCount: query.data?.lineCount ?? 0,
      isLoading: query.isPending,
      isError: query.isError,
      refetch: () => void query.refetch(),
    },
    bookOpen,
    toggleBook,
    arrows,
    hoverMove,
    clearHover,
    playBookMove,
    playUci,
    engine,
    shownTurn: turnOf(history.fen),
  };
}
