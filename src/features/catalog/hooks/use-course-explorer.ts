import { useCallback, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DEFAULT_POSITION } from 'chess.js';
import type { CourseExplorerMove } from '@/api/catalog';
import { useChessGame } from '@/features/board/hooks/use-chess-game';
import { useBoardInput } from '@/features/board/hooks/use-board-input';
import { useBoardFlip } from '@/features/board/hooks/use-board-flip';
import { useBoardLook } from '@/features/board-prefs/hooks/use-board-look';
import { useBoardPrefs } from '@/features/board-prefs/hooks/use-board-prefs';
import { courseExplorerQueryOptions } from '@/features/catalog/api/queries';




export type ExplorerTab = 'book' | 'moves';

export interface CourseExplorerView {
  
  fen: string;
  turn: 'w' | 'b';
  flip: { flipped: boolean; flip: () => void };
  showNotation: boolean;
  look: ReturnType<typeof useBoardLook>;
  input: ReturnType<typeof useBoardInput>;
  tab: ExplorerTab;
  setTab: (next: ExplorerTab) => void;
  
  book: {
    moves: CourseExplorerMove[];
    lineCount: number;
    isLoading: boolean;
    isError: boolean;
    refetch: () => void;
  };
  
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
  const [tab, setTab] = useState<ExplorerTab>('book');

  
  
  const input = useBoardInput({
    fen: game.fen,
    onMove: (from, to, promotion) => game.play(`${from}${to}${promotion ?? ''}`) !== null,
  });

  const query = useQuery(courseExplorerQueryOptions(courseId, game.fen));

  const playBookMove = useCallback(
    (move: CourseExplorerMove) => {
      game.play(move.uci);
    },
    [game],
  );

  const reset = useCallback(() => game.setPosition(DEFAULT_POSITION), [game]);

  return {
    fen: game.fen,
    turn: game.turn,
    flip,
    showNotation: prefs.showNotation,
    look,
    input,
    tab,
    setTab,
    book: {
      moves: query.data?.moves ?? [],
      lineCount: query.data?.lineCount ?? 0,
      isLoading: query.isPending,
      isError: query.isError,
      refetch: () => void query.refetch(),
    },
    played: game.sanHistory,
    playBookMove,
    reset,
    hasMoves: game.sanHistory.length > 0,
  };
}
