import { useCallback, useEffect, useRef, useState } from 'react';
import type { SolutionLine, SolutionNode } from '@/features/board/utils/solution';
import { isMateMove, uciToSan } from '@/features/board/utils/chess-utils';
import { BOARD_ANIMATION_MS, MOVE_MARK_MS } from '@/features/board/constants';
import { useChessGame } from '@/features/board/hooks/use-chess-game';
import { useBoardInput } from '@/features/board/hooks/use-board-input';
import type { ChallengePuzzleDetail } from '@/features/challenge/constants';

export type PuzzlePhase = 'solving' | 'solved' | 'failed';

export type PuzzleResult = 'correct' | 'wrong';


export type PuzzleMoveMark = { square: string; verdict: 'correct' | 'wrong' };


function phaseOfResult(result: PuzzleResult): PuzzlePhase {
  return result === 'correct' ? 'solved' : 'failed';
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
  
  const [lastMoveMark, setLastMoveMark] = useState<PuzzleMoveMark | null>(null);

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
        setLastMoveMark({ square: to, verdict: 'correct' });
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
        setLastMoveMark({ square: to, verdict: 'wrong' });
        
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
      setLastMoveMark({ square: to, verdict: 'correct' });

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

  
  const lineFenRef = useRef(line.fen);
  useEffect(() => {
    if (lineFenRef.current === line.fen) return;
    lineFenRef.current = line.fen;
    input.clearSelection();
    setPhase('solving');
    setExpectedSan(null);
    setLastMoveMark(null);
    doneRef.current = false;
    childrenRef.current = line.tree.rootChildren;
  }, [input.clearSelection, line.fen, line.tree.rootChildren]);

  
  useEffect(() => {
    if (lastMoveMark === null) return;
    const timer = window.setTimeout(() => setLastMoveMark(null), MOVE_MARK_MS);
    return () => window.clearTimeout(timer);
  }, [lastMoveMark]);

  
  const skip = useCallback(() => {
    if (phase !== 'solving' || doneRef.current) return;
    const expected = childrenRef.current[0]?.uciMove;
    finish('wrong', {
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
    lastMoveMark,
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
