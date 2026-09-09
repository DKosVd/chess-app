import { useCallback, useRef, useState } from 'react';
import type { Position, SolutionNode } from '@/api/session';
import { uciToSan } from '@/features/board/chess-utils';
import { useChessGame } from '@/features/board/use-chess-game';
import { useBoardInput } from '@/features/board/use-board-input';

export type PuzzlePhase = 'solving' | 'solved' | 'failed';
export type PuzzleResult = 'correct' | 'wrong';


function matchNode(nodes: SolutionNode[], uci: string): SolutionNode | undefined {
  return nodes.find((n) => n.uciMove === uci || (n.acceptedAlternatives ?? []).includes(uci));
}


export function useChallengePuzzle(position: Position, onDone: (result: PuzzleResult) => void) {
  const game = useChessGame(position.fen);
  const [phase, setPhase] = useState<PuzzlePhase>('solving');
  const [feedback, setFeedback] = useState<'idle' | 'wrong'>('idle');
  const [wrongSan, setWrongSan] = useState<string | null>(null);

  const doneRef = useRef(false);
  const childrenRef = useRef<SolutionNode[]>(position.solution.rootChildren);

  const finish = useCallback(
    (result: PuzzleResult, san?: string | null) => {
      if (doneRef.current) return;
      doneRef.current = true;
      setWrongSan(san ?? null);
      setFeedback(result === 'wrong' ? 'wrong' : 'idle');
      setPhase(result === 'correct' ? 'solved' : 'failed');
      onDone(result);
    },
    [onDone],
  );

  
  const makeMove = useCallback(
    (from: string, to: string, promotion?: string): boolean => {
      if (phase !== 'solving' || doneRef.current) return false;
      const uci = `${from}${to}${promotion ?? ''}`;
      const node = matchNode(childrenRef.current, uci);
      const fenBefore = game.fen;

      
      if (!node) {
        const played = game.play(uci);
        if (!played) return false;
        const expected = childrenRef.current[0]?.uciMove;
        const expectedSan = expected ? uciToSan(fenBefore, expected) : null;
        finish('wrong', expectedSan);
        return true;
      }

      
      const played = game.play(uci);
      if (!played) return false;

      const children = node.children ?? [];
      const replyUci = node.replyUci ?? null;
      if (children.length === 0 && !replyUci) {
        finish('correct');
        return true;
      }
      if (replyUci) game.play(replyUci);
      childrenRef.current = children;
      return true;
    },
    [phase, game, finish],
  );

  const input = useBoardInput({
    fen: game.fen,
    onMove: makeMove,
  });

  return {
    fen: game.fen,
    phase,
    feedback,
    wrongSan,
    squareStyles: input.squareStyles,
    makeDrop: input.makeDrop,
    makeMove,
    selectSquare: input.selectSquare,
    promotion: input.pendingPromotion,
    pickPromotion: input.promote,
    cancelPromotion: input.cancelPromotion,
  };
}
