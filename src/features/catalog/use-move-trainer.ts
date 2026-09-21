import { useCallback, useMemo, useRef, useState } from 'react';
import type { CourseLine } from './course-line';
import { play, turnOf, type Side } from '@/features/board/chess-utils';
import { BOARD_ANIMATION_MS } from '@/features/board/constants';
import { historyStepId, plyOfStepId, sequenceTokens } from '@/features/board/sequence-tokens';
import { useChessGame } from '@/features/board/use-chess-game';
import { useBoardInput } from '@/features/board/use-board-input';

export type TrainerPhase = 'running' | 'done';

export interface TrainerResult {
  perfect: boolean;
  mistakes: number;
}


export type LineMoveState = 'played' | 'current' | 'upcoming';


export type LineMoveMark = 'your' | 'auto' | null;

export interface LineMovePreview {
  san: string;
  key: boolean;
  state: LineMoveState;
}


export function useMoveTrainer(line: CourseLine, onComplete: (result: TrainerResult) => void) {
  const moves = line.plies;
  const keyIndices = useMemo(
    () => moves.map((m, i) => (m.key ? i : -1)).filter((i) => i >= 0),
    [moves],
  );
  const firstKeyIdx = keyIndices[0] ?? moves.length;

  
  const initialFen = useMemo(() => {
    let f = line.fen;
    for (let i = 0; i < firstKeyIdx; i += 1) {
      const next = play(f, moves[i].uci);
      if (!next) break;
      f = next.fen;
    }
    return f;
  }, [line.fen, moves, firstKeyIdx]);

  const hasKeys = keyIndices.length > 0;
  const userColor: Side = turnOf(initialFen);

  const game = useChessGame(initialFen);

  const [phase, setPhase] = useState<TrainerPhase>(hasKeys ? 'running' : 'done');
  const [result, setResult] = useState<TrainerResult | null>(null);
  const [expectedIdx, setExpectedIdx] = useState(firstKeyIdx);
  const [feedback, setFeedback] = useState<'idle' | 'wrong'>('idle');
  const [mistakes, setMistakes] = useState(0);

  const phaseRef = useRef<TrainerPhase>(phase);
  phaseRef.current = phase;
  const expectedIdxRef = useRef(firstKeyIdx);
  expectedIdxRef.current = expectedIdx;
  const mistakesRef = useRef(0);
  const revealedRef = useRef(false);
  const doneRef = useRef(!hasKeys);

  const finish = useCallback(
    (finished: TrainerResult) => {
      if (doneRef.current) return;
      doneRef.current = true;
      setResult(finished);
      setPhase('done');
      onComplete(finished);
    },
    [onComplete],
  );

  
  const advanceAfter = useCallback(
    (playedIdx: number) => {
      const tail: string[] = [];
      let i = playedIdx + 1;
      while (i < moves.length && !moves[i].key) {
        tail.push(moves[i].uci);
        i += 1;
      }
      const nextIdx = i;
      game.playSequence(tail, BOARD_ANIMATION_MS, () => {
        if (nextIdx >= moves.length) {
          finish({
            perfect: mistakesRef.current === 0 && !revealedRef.current,
            mistakes: mistakesRef.current,
          });
        } else {
          expectedIdxRef.current = nextIdx;
          setExpectedIdx(nextIdx);
          setFeedback('idle');
        }
      });
    },
    [moves, game, finish],
  );

  
  const applyCorrect = useCallback(
    (idx: number) => {
      game.play(moves[idx].uci);
      advanceAfter(idx);
    },
    [moves, game, advanceAfter],
  );

  
  const makeMove = useCallback(
    (from: string, to: string, promotion?: string): boolean => {
      if (phaseRef.current !== 'running') return false;
      const piece = game.pieceAt(from);
      if (!piece || piece.color !== userColor) return false;

      const expected = moves[expectedIdxRef.current];
      const uci = `${from}${to}${promotion ?? ''}`;
      if (game.tryMove(uci) === null) return false;

      if (uci === expected.uci) {
        setFeedback('idle');
        applyCorrect(expectedIdxRef.current);
        return true;
      }

      
      mistakesRef.current += 1;
      setMistakes(mistakesRef.current);
      setFeedback('wrong');
      return true;
    },
    [game, moves, userColor, applyCorrect],
  );

  
  const revealMove = useCallback(() => {
    if (phaseRef.current !== 'running') return;
    revealedRef.current = true;
    applyCorrect(expectedIdxRef.current);
  }, [applyCorrect]);

  
  const reset = useCallback(() => {
    doneRef.current = false;
    mistakesRef.current = 0;
    revealedRef.current = false;
    setResult(null);
    setMistakes(0);
    setFeedback('idle');
    game.setPosition(initialFen);
    expectedIdxRef.current = firstKeyIdx;
    setExpectedIdx(firstKeyIdx);
    setPhase('running');
  }, [game, initialFen, firstKeyIdx]);

  const input = useBoardInput({ fen: game.fen, onMove: makeMove });

  
  const linePreview = useMemo<LineMovePreview[]>(
    () =>
      moves.map((m, i) => {
        const state: LineMoveState =
          phase === 'done'
            ? 'played'
            : i < expectedIdx
              ? 'played'
              : i === expectedIdx
                ? 'current'
                : 'upcoming';
        return { san: m.san, key: Boolean(m.key), state };
      }),
    [moves, expectedIdx, phase],
  );

  
  const markOf = useCallback(
    (nodeId: string): LineMoveMark => {
      const move = linePreview[plyOfStepId(nodeId) - 1];
      if (!move) return null;
      if (move.state === 'current') return 'your';
      return move.state === 'played' && !move.key ? 'auto' : null;
    },
    [linePreview],
  );

  return {
    fen: game.fen,
    userColor,
    phase,
    
    result,
    feedback,
    mistakes,
    line: linePreview,
    
    tokens: sequenceTokens(
      line.fen,
      moves.map((m) => m.san),
    ),
    currentId: historyStepId(phase === 'done' ? moves.length : expectedIdx + 1),
    markOf,
    hasKeys,
    squareStyles: input.squareStyles,
    makeDrop: input.makeDrop,
    selectSquare: input.selectSquare,
    promotion: input.pendingPromotion,
    pickPromotion: input.promote,
    cancelPromotion: input.cancelPromotion,
    revealMove,
    reset,
  };
}
