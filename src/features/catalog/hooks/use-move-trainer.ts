import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CourseLine } from '@/features/catalog/utils/course-line';
import { play, turnOf, type Side } from '@/features/board/utils/chess-utils';
import { BOARD_ANIMATION_MS } from '@/features/board/constants';
import { historyStepId, sequenceTokens } from '@/features/board/utils/sequence-tokens';
import { useChessGame } from '@/features/board/hooks/use-chess-game';
import { useBoardInput } from '@/features/board/hooks/use-board-input';


const HINT_SHOW_MS = BOARD_ANIMATION_MS * 3;

export type TrainerPhase = 'running' | 'done';

export interface TrainerResult {
  perfect: boolean;
  mistakes: number;
}


export type LineMoveState = 'played' | 'current' | 'upcoming';


export function useMoveTrainer(
  line: CourseLine,
  onComplete: (result: TrainerResult) => void,
  {
    
    firstPass = false,
  }: { firstPass?: boolean } = {},
) {
  const moves = line.plies;
  const keyIndices = useMemo(
    () => moves.map((m, i) => (m.key ? i : -1)).filter((i) => i >= 0),
    [moves],
  );
  const firstKeyIdx = keyIndices[0] ?? moves.length;

  
  const prelude = useMemo(
    () => moves.slice(0, firstKeyIdx).map((move) => move.uci),
    [moves, firstKeyIdx],
  );

  
  const afterPreludeFen = useMemo(() => {
    let fen = line.fen;
    for (const uci of prelude) {
      const next = play(fen, uci);
      if (!next) break;
      fen = next.fen;
    }
    return fen;
  }, [line.fen, prelude]);

  const hasKeys = keyIndices.length > 0;
  const userColor: Side = turnOf(afterPreludeFen);

  const game = useChessGame(line.fen);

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
  const doneRef = useRef(!hasKeys);
  
  const firstPassRef = useRef(firstPass);
  firstPassRef.current = firstPass;
  
  const hintTimerRef = useRef<number | null>(null);

  const cancelHint = useCallback(() => {
    if (hintTimerRef.current === null) return;
    window.clearTimeout(hintTimerRef.current);
    hintTimerRef.current = null;
  }, []);

  useEffect(() => cancelHint, [cancelHint]);

  
  
  
  const { playSequence } = game;
  const playPrelude = useCallback(() => {
    if (prelude.length === 0) return;
    playSequence(prelude, BOARD_ANIMATION_MS);
  }, [playSequence, prelude]);

  useEffect(playPrelude, [playPrelude]);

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
            perfect: mistakesRef.current === 0,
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

      
      
      setFeedback('wrong');
      if (firstPassRef.current) return true;
      mistakesRef.current += 1;
      setMistakes(mistakesRef.current);
      return true;
    },
    [game, moves, userColor, applyCorrect],
  );

  
  const revealMove = useCallback(() => {
    if (phaseRef.current !== 'running' || !firstPassRef.current) return;
    const move = moves[expectedIdxRef.current];
    if (!move) return;
    cancelHint();
    game.play(move.uci);
    hintTimerRef.current = window.setTimeout(() => {
      hintTimerRef.current = null;
      
      game.revert();
    }, HINT_SHOW_MS);
  }, [cancelHint, game, moves]);

  
  const reset = useCallback(() => {
    cancelHint();
    doneRef.current = false;
    mistakesRef.current = 0;
    setResult(null);
    setMistakes(0);
    setFeedback('idle');
    game.setPosition(line.fen);
    expectedIdxRef.current = firstKeyIdx;
    setExpectedIdx(firstKeyIdx);
    setPhase(hasKeys ? 'running' : 'done');
    
    playPrelude();
  }, [cancelHint, game, line.fen, firstKeyIdx, hasKeys, playPrelude]);

  const input = useBoardInput({ fen: game.fen, onMove: makeMove });

  return {
    fen: game.fen,
    userColor,
    phase,
    
    result,
    feedback,
    mistakes,
    
    tokens: sequenceTokens(
      line.fen,
      
      moves,
    ),
    currentId: historyStepId(phase === 'done' ? moves.length : expectedIdx + 1),
    
    shownPly: phase === 'done' ? moves.length : expectedIdx,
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
