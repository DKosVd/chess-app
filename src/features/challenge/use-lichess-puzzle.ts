import { useCallback, useRef, useState } from 'react';
import type { LichessPuzzle } from '@/api/challenge';
import { play, turnOf, uciToSan } from '@/features/board/chess-utils';
import { useChessGame } from '@/features/board/use-chess-game';
import { useBoardInput } from '@/features/board/use-board-input';

export type PuzzlePhase = 'solving' | 'solved' | 'failed';
export type PuzzleResult = 'correct' | 'wrong';


export function useLichessPuzzle(
  puzzle: LichessPuzzle,
  onDone: (result: PuzzleResult) => void,
) {
  const ucis = puzzle.moves.trim().split(/\s+/).filter(Boolean);
  
  const userColor: 'w' | 'b' = turnOf(puzzle.fen) === 'w' ? 'b' : 'w';

  
  const initialFen = ucis[0] ? play(puzzle.fen, ucis[0])?.fen ?? puzzle.fen : puzzle.fen;
  const game = useChessGame(initialFen);

  const [expectedIdx, setExpectedIdx] = useState(1);
  const [phase, setPhase] = useState<PuzzlePhase>('solving');
  const [feedback, setFeedback] = useState<'idle' | 'wrong'>('idle');
  const [wrongSan, setWrongSan] = useState<string | null>(null);

  const doneRef = useRef(false);
  const ucisRef = useRef(ucis);
  const expectedIdxRef = useRef(1);
  expectedIdxRef.current = expectedIdx;

  const finish = useCallback(
    (result: PuzzleResult, san?: string | null) => {
      if (doneRef.current) return;
      doneRef.current = true;
      setWrongSan(san ?? null);
      setPhase(result === 'correct' ? 'solved' : 'failed');
      onDone(result);
    },
    [onDone],
  );

  
  const makeMove = useCallback(
    (from: string, to: string, promotion?: string): boolean => {
      if (phase !== 'solving' || doneRef.current) return false;
      
      const piece = game.pieceAt(from);
      if (!piece || piece.color !== userColor) return false;

      const expected = ucisRef.current[expectedIdxRef.current];
      const uci = `${from}${to}${promotion ?? ''}`;
      
      const fenBefore = game.fen;

      
      if (uci === expected) {
        const played = game.play(expected);
        if (!played) return false;
        const afterOpponentIdx = expectedIdxRef.current + 1;
        if (afterOpponentIdx < ucisRef.current.length) {
          game.play(ucisRef.current[afterOpponentIdx]);
        }
        setFeedback('idle');

        const nextIdx = afterOpponentIdx + 1;
        if (nextIdx >= ucisRef.current.length) {
          finish('correct'); 
        } else {
          setExpectedIdx(nextIdx);
        }
        return true;
      }

      
      const played = game.play(uci);
      if (!played) return false;
      setFeedback('wrong');
      const expectedSan = expected ? uciToSan(fenBefore, expected) : null;
      finish('wrong', expectedSan);
      return true;
    },
    [phase, game, userColor, finish],
  );

  const input = useBoardInput({
    fen: game.fen,
    onMove: makeMove,
    
  });

  return {
    fen: game.fen,
    userColor,
    phase,
    feedback,
    wrongSan,
    squareStyles: input.squareStyles,
    makeDrop: input.makeDrop,
    makeMove,
    selectSquare: input.selectSquare,
  };
}
