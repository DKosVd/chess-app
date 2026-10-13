import { useCallback, useRef, useState } from 'react';
import type { SolutionLine, SolutionNode } from '@/features/board/utils/solution';
import { isMateMove, uciToSan } from '@/features/board/utils/chess-utils';
import { BOARD_ANIMATION_MS } from '@/features/board/constants';
import { useChessGame } from '@/features/board/hooks/use-chess-game';
import { useBoardInput } from '@/features/board/hooks/use-board-input';
import type { ChallengePuzzleDetail } from '@/features/challenge/constants';

export type PuzzlePhase = 'solving' | 'solved' | 'failed' | 'skipped';

export type PuzzleResult = 'correct' | 'wrong' | 'skipped';


function phaseOfResult(result: PuzzleResult): PuzzlePhase {
  if (result === 'correct') return 'solved';
  return result === 'skipped' ? 'skipped' : 'failed';
}


function matchNode(nodes: SolutionNode[], uci: string): SolutionNode | undefined {
  return nodes.find((n) => n.uciMove === uci || (n.acceptedAlternatives ?? []).includes(uci));
}


export function useChallengePuzzle(
  line: SolutionLine,
  onDone: (result: PuzzleResult, detail: ChallengePuzzleDetail) => void,
) {
  const game = useChessGame(line.fen);
  const [phase, setPhase] = useState<PuzzlePhase>('solving');
  const [expectedSan, setExpectedSan] = useState<string | null>(null);

  const doneRef = useRef(false);
  const childrenRef = useRef<SolutionNode[]>(line.tree.rootChildren);

  const finish = useCallback(
    (result: PuzzleResult, detail: ChallengePuzzleDetail) => {
      if (doneRef.current) return;
      doneRef.current = true;
      setExpectedSan(detail.expectedSan);
      setPhase(phaseOfResult(result));
      onDone(result, detail);
    },
    [onDone],
  );

  
  const makeMove = useCallback(
    (from: string, to: string, promotion?: string): boolean => {
      if (phase !== 'solving' || doneRef.current) return false;
      const uci = `${from}${to}${promotion ?? ''}`;
      const node = matchNode(childrenRef.current, uci);
      const fenBefore = game.fen;

      
      if (isMateMove(fenBefore, uci)) {
        const mate = game.play(uci);
        if (!mate) return false;
        finish('correct', {
          sans: game.currentSans(),
          playedSan: null,
          expectedSan: null,
          startFen: line.fen,
        });
        return true;
      }

      
      if (!node) {
        const played = game.play(uci);
        if (!played) return false;
        const expected = childrenRef.current[0]?.uciMove;
        const expectedSan = expected ? uciToSan(fenBefore, expected) : null;
        
        finish('wrong', {
          sans: game.currentSans(),
          playedSan: played.san,
          expectedSan,
          startFen: line.fen,
        });
        return true;
      }

      
      const played = game.play(uci);
      if (!played) return false;

      const children = node.children ?? [];
      const replyUci = node.replyUci ?? null;
      if (children.length === 0 && !replyUci) {
        finish('correct', {
          sans: game.currentSans(),
          playedSan: null,
          expectedSan: null,
          startFen: line.fen,
        });
        return true;
      }
      
      
      if (replyUci) game.playSequence([replyUci], BOARD_ANIMATION_MS);
      childrenRef.current = children;
      return true;
    },
    [phase, game, finish, line.fen],
  );

  const input = useBoardInput({
    fen: game.fen,
    onMove: makeMove,
  });

  
  const skip = useCallback(() => {
    if (phase !== 'solving' || doneRef.current) return;
    const expected = childrenRef.current[0]?.uciMove;
    finish('skipped', {
      sans: game.currentSans(),
      playedSan: null,
      expectedSan: expected ? uciToSan(game.fen, expected) : null,
      startFen: line.fen,
    });
  }, [finish, game, line.fen, phase]);

  return {
    fen: game.fen,
    
    startFen: line.fen,
    moves: game.moveHistory.map((m) => ({
      san: m.san,
      color: m.color,
      uci: `${m.from}${m.to}${m.promotion ?? ''}`,
    })),
    phase,
    expectedSan,
    skip,
    squareStyles: input.squareStyles,
    makeDrop: input.makeDrop,
    makeMove,
    selectSquare: input.selectSquare,
    promotion: input.pendingPromotion,
    pickPromotion: input.promote,
    cancelPromotion: input.cancelPromotion,
  };
}
