import { useCallback, useMemo, useState, type CSSProperties } from 'react';
import type { DrillItem } from '@/api/drills';
import { sanToUci } from '@/features/board/chess-utils';
import { useChessGame } from '@/features/board/use-chess-game';
import { useBoardInput } from '@/features/board/use-board-input';


export interface DrillAnswer {
  correct: boolean;
  
  expected: string | null;
}

export interface DrillSolver {
  fen: string;
  squareStyles: Record<string, CSSProperties>;
  selectedFrom: string | null;
  makeDrop: (from: string, to: string, pieceType: string) => boolean;
  selectSquare: (square: string, pieceType: string | null) => void;
  answer: DrillAnswer | null;
}


export function useDrillSolver(
  item: DrillItem,
  onAnswer: (answer: DrillAnswer) => void,
): DrillSolver {
  const game = useChessGame(item.fen ?? '');
  const [answer, setAnswer] = useState<DrillAnswer | null>(null);

  
  const expectedUci = useMemo(() => {
    if (!item.fen || item.kind !== 'STORM' || !item.topMove) return null;
    return sanToUci(item.fen, item.topMove);
  }, [item.fen, item.kind, item.topMove]);

  const handleMove = useCallback(
    (from: string, to: string, promotion?: string): boolean => {
      if (answer) return false;
      const uci = `${from}${to}${promotion ?? ''}`;
      if (game.tryMove(uci) === null) return false;
      if (!game.play(uci)) return false;

      const result: DrillAnswer = {
        correct: expectedUci !== null && uci === expectedUci,
        expected: item.topMove ?? null,
      };
      setAnswer(result);
      onAnswer(result);
      return true;
    },
    [answer, expectedUci, game, item.topMove, onAnswer],
  );

  const input = useBoardInput({ fen: game.fen, onMove: handleMove });

  return {
    fen: game.fen,
    squareStyles: input.squareStyles,
    selectedFrom: input.selectedFrom,
    makeDrop: input.makeDrop,
    selectSquare: input.selectSquare,
    answer,
  };
}
