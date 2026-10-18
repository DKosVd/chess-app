import { useCallback, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DEFAULT_POSITION } from 'chess.js';
import type { CourseExplorerMove } from '@/api/catalog';
import type { BoardArrow } from '@/features/board/components/interactive-board';
import { useChessGame } from '@/features/board/hooks/use-chess-game';
import { useBoardInput } from '@/features/board/hooks/use-board-input';
import { useBoardFlip } from '@/features/board/hooks/use-board-flip';
import { useBoardLook } from '@/features/board-prefs/hooks/use-board-look';
import { useBoardPrefs } from '@/features/board-prefs/hooks/use-board-prefs';
import { courseExplorerQueryOptions } from '@/features/catalog/api/queries';
import { arrowOfBookMove } from '@/features/catalog/utils/book-arrow';



export interface CourseExplorerView {
  
  fen: string;
  turn: 'w' | 'b';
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
  
  played: string[];
  
  playBookMove: (move: CourseExplorerMove) => void;
  
  reset: () => void;
  hasMoves: boolean;
}

export function useCourseExplorer(courseId: string | undefined): CourseExplorerView {
  const game = useChessGame(DEFAULT_POSITION);
  const flip = useBoardFlip();
  const { prefs } = useBoardPrefs();
  const look = useBoardLook();
  
  const [bookOpen, setBookOpen] = useState(true);
  
  const [hoveredUci, setHoveredUci] = useState<string | null>(null);

  
  
  const input = useBoardInput({
    fen: game.fen,
    onMove: (from, to, promotion) => game.play(`${from}${to}${promotion ?? ''}`) !== null,
  });

  const query = useQuery(courseExplorerQueryOptions(courseId, game.fen));

  
  const arrows = useMemo<BoardArrow[]>(() => {
    if (!hoveredUci) return [];
    const arrow = arrowOfBookMove(hoveredUci);
    return arrow ? [arrow] : [];
  }, [hoveredUci]);

  const playBookMove = useCallback(
    (move: CourseExplorerMove) => {
      
      setHoveredUci(null);
      game.play(move.uci);
    },
    [game],
  );

  const reset = useCallback(() => {
    setHoveredUci(null);
    game.setPosition(DEFAULT_POSITION);
  }, [game]);
  const hoverMove = useCallback((move: CourseExplorerMove) => setHoveredUci(move.uci), []);
  const clearHover = useCallback(() => setHoveredUci(null), []);
  const toggleBook = useCallback(() => {
    
    setHoveredUci(null);
    setBookOpen((previous) => !previous);
  }, []);

  return {
    fen: game.fen,
    turn: game.turn,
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
    played: game.sanHistory,
    playBookMove,
    reset,
    hasMoves: game.sanHistory.length > 0,
  };
}
