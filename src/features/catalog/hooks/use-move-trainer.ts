import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CourseLineType } from '@/api/catalog';
import type { CourseLine } from '@/features/catalog/utils/course-line';
import { play, turnOf, type Side } from '@/features/board/utils/chess-utils';
import { DEMO_GAP_MS, HINT_SHOW_MS, LINE_STEP_MS } from '@/features/catalog/constants';
import type { LastMoveMark } from '@/features/board/components/move-verdict-badge';
import { MOVE_MARK_MS, WRONG_REVERT_MS } from '@/features/board/constants';
import { historyStepId } from '@/features/board/utils/sequence-tokens';
import { useChessGame } from '@/features/board/hooks/use-chess-game';
import { useBoardInput } from '@/features/board/hooks/use-board-input';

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
    
    depthMoves = null,
    
    kind = 'repeat',
  }: {
    firstPass?: boolean;
    depthMoves?: number | null;
    kind?: CourseLineType;
  } = {},
) {
  const allMoves = line.plies;
  
  const moves = useMemo(() => {
    if (!depthMoves || depthMoves <= 0) return allMoves;
    const keyed = allMoves
      .map((move, index) => (move.key ? index : -1))
      .filter((index) => index >= 0);
    if (keyed.length <= depthMoves) return allMoves;
    const lastAsked = keyed[depthMoves - 1];
    return lastAsked === undefined ? allMoves : allMoves.slice(0, lastAsked + 1);
  }, [allMoves, depthMoves]);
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

  
  const hasKeys = kind !== 'theoretic' && keyIndices.length > 0;
  
  const exercise = kind === 'exercise';
  const userColor: Side = turnOf(afterPreludeFen);

  const game = useChessGame(line.fen);

  const [phase, setPhase] = useState<TrainerPhase>(hasKeys ? 'running' : 'done');
  const [result, setResult] = useState<TrainerResult | null>(null);
  const [expectedIdx, setExpectedIdx] = useState(firstKeyIdx);
  const [feedback, setFeedback] = useState<'idle' | 'wrong' | 'alternative'>('idle');
  
  const [revealed, setRevealed] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  
  const [lastMoveMark, setLastMoveMark] = useState<LastMoveMark | null>(null);
  
  const [hinted, setHinted] = useState(false);

  const phaseRef = useRef<TrainerPhase>(phase);
  phaseRef.current = phase;
  const expectedIdxRef = useRef(firstKeyIdx);
  expectedIdxRef.current = expectedIdx;
  const mistakesRef = useRef(0);
  const doneRef = useRef(!hasKeys);
  
  const firstPassRef = useRef(firstPass);
  firstPassRef.current = firstPass;
  
  const exerciseRef = useRef(exercise);
  exerciseRef.current = exercise;
  
  const hintedRef = useRef(false);
  
  const hintTimerRef = useRef<number | null>(null);
  
  const demoTimerRef = useRef<number | null>(null);
  
  const markTimerRef = useRef<number | null>(null);
  
  const demoOnBoardRef = useRef(false);
  
  const demoSquaresRef = useRef<{ from: string; to: string } | null>(null);

  const cancelHint = useCallback(() => {
    if (demoTimerRef.current !== null) {
      window.clearTimeout(demoTimerRef.current);
      demoTimerRef.current = null;
    }
    if (markTimerRef.current !== null) {
      window.clearTimeout(markTimerRef.current);
      markTimerRef.current = null;
    }
    if (hintTimerRef.current === null) return;
    window.clearTimeout(hintTimerRef.current);
    hintTimerRef.current = null;
  }, []);

  useEffect(() => cancelHint, [cancelHint]);

  
  
  
  
  const { play: playMove, revert: revertMove, playSequence } = game;

  
  const showExpected = useCallback(
    (gapMs: number, auto: boolean) => {
      if (!firstPassRef.current && !exerciseRef.current) return;
      if (auto && exerciseRef.current) return;
      if (phaseRef.current !== 'running') return;
      const move = moves[expectedIdxRef.current];
      if (!move) return;
      cancelHint();
      demoTimerRef.current = window.setTimeout(() => {
        demoTimerRef.current = null;
        playMove(move.uci);
        
        demoOnBoardRef.current = true;
        demoSquaresRef.current = { from: move.uci.slice(0, 2), to: move.uci.slice(2, 4) };
        hintTimerRef.current = window.setTimeout(() => {
          hintTimerRef.current = null;
          demoOnBoardRef.current = false;
          demoSquaresRef.current = null;
          
          revertMove();
        }, HINT_SHOW_MS);
      }, gapMs);
    },
    [cancelHint, moves, playMove, revertMove],
  );

  
  const abortDemo = useCallback(() => {
    const onBoard = demoOnBoardRef.current;
    cancelHint();
    demoOnBoardRef.current = false;
    demoSquaresRef.current = null;
    if (!onBoard) return false;
    revertMove();
    return true;
  }, [cancelHint, revertMove]);

  
  const realSquare = useCallback((square: string): string => {
    const demo = demoSquaresRef.current;
    return demo && square === demo.to ? demo.from : square;
  }, []);

  
  
  const playPrelude = useCallback(() => {
    
    
    playSequence(prelude, LINE_STEP_MS, () => showExpected(DEMO_GAP_MS, true));
  }, [playSequence, prelude, showExpected]);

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

  
  const trainerResult = useCallback((): TrainerResult => {
    return {
      perfect: mistakesRef.current === 0 && !hintedRef.current,
      mistakes: mistakesRef.current,
    };
  }, []);

  
  const advanceAfter = useCallback(
    (playedIdx: number) => {
      const tail: string[] = [];
      let i = playedIdx + 1;
      while (i < moves.length && !moves[i].key) {
        tail.push(moves[i].uci);
        i += 1;
      }
      const nextIdx = i;
      game.playSequence(tail, LINE_STEP_MS, () => {
        if (nextIdx >= moves.length) {
          finish(trainerResult());
        } else {
          expectedIdxRef.current = nextIdx;
          setExpectedIdx(nextIdx);
          setFeedback('idle');
          
          showExpected(DEMO_GAP_MS, true);
        }
      });
    },
    [moves, game, finish, showExpected, trainerResult],
  );

  
  const applyCorrect = useCallback(
    (idx: number) => {
      const move = moves[idx];
      game.play(move.uci);
      
      
      if (move) {
        setLastMoveMark({ square: move.uci.slice(2, 4), verdict: 'correct' });
        if (markTimerRef.current !== null) window.clearTimeout(markTimerRef.current);
        markTimerRef.current = window.setTimeout(() => {
          markTimerRef.current = null;
          setLastMoveMark(null);
        }, MOVE_MARK_MS);
      }
      advanceAfter(idx);
    },
    [moves, game, advanceAfter],
  );

  
  const showRejected = useCallback(
    (uci: string, verdict: 'wrong' | 'neutral', holdMs: number) => {
      cancelHint();
      playMove(uci);
      setLastMoveMark({ square: uci.slice(2, 4), verdict });
      demoOnBoardRef.current = true;
      demoSquaresRef.current = { from: uci.slice(0, 2), to: uci.slice(2, 4) };
      hintTimerRef.current = window.setTimeout(() => {
        hintTimerRef.current = null;
        demoOnBoardRef.current = false;
        demoSquaresRef.current = null;
        
        
        setLastMoveMark(null);
        revertMove();
      }, holdMs);
    },
    [cancelHint, playMove, revertMove],
  );

  
  const makeMove = useCallback(
    (from: string, to: string, promotion?: string): boolean => {
      if (phaseRef.current !== 'running') return false;
      
      
      const start = realSquare(from);
      
      
      abortDemo();
      const piece = game.pieceAt(start);
      if (!piece || piece.color !== userColor) return false;

      const expected = moves[expectedIdxRef.current];
      const uci = `${start}${to}${promotion ?? ''}`;
      if (game.tryMove(uci) === null) return false;

      if (uci === expected.uci) {
        setFeedback('idle');
        applyCorrect(expectedIdxRef.current);
        return true;
      }

      
      
      if (exerciseRef.current && expected.alternatives?.includes(uci)) {
        setFeedback('alternative');
        showRejected(uci, 'neutral', HINT_SHOW_MS);
        return true;
      }

      
      
      
      setFeedback('wrong');
      showRejected(uci, 'wrong', WRONG_REVERT_MS);
      if (firstPassRef.current) return true;
      mistakesRef.current += 1;
      setMistakes(mistakesRef.current);
      return true;
    },
    [abortDemo, game, moves, realSquare, userColor, applyCorrect, showRejected],
  );

  
  const revealMove = useCallback(() => {
    if (phaseRef.current !== 'running') return;
    if (!firstPassRef.current && !exerciseRef.current) return;
    if (!moves[expectedIdxRef.current]) return;
    hintedRef.current = true;
    setHinted(true);
    
    
    showExpected(0, false);
  }, [moves, showExpected]);

  
  const revealSolution = useCallback(() => {
    if (phaseRef.current !== 'running' || !exerciseRef.current) return;
    abortDemo();
    setRevealed(true);
    setFeedback('idle');
    finish({ perfect: false, mistakes: mistakesRef.current });
  }, [abortDemo, finish]);

  
  const reset = useCallback(() => {
    abortDemo();
    doneRef.current = false;
    mistakesRef.current = 0;
    hintedRef.current = false;
    setResult(null);
    setMistakes(0);
    setHinted(false);
    setLastMoveMark(null);
    setFeedback('idle');
    setRevealed(false);
    game.setPosition(line.fen);
    expectedIdxRef.current = firstKeyIdx;
    setExpectedIdx(firstKeyIdx);
    setPhase(hasKeys ? 'running' : 'done');
    
    playPrelude();
  }, [abortDemo, game, line.fen, firstKeyIdx, hasKeys, playPrelude]);

  const input = useBoardInput({
    fen: game.fen,
    
    liveFen: game.currentFen,
    onMove: makeMove,
  });

  
  const makeDrop = useCallback(
    (from: string, to: string, pieceType: string) => {
      const real = realSquare(from);
      abortDemo();
      return input.makeDrop(real, to, pieceType);
    },
    [abortDemo, input.makeDrop, realSquare],
  );

  
  const selectSquare = useCallback(
    (square: string) => {
      const demo = demoSquaresRef.current;
      const real = demo && square === demo.to && input.selectedFrom === null ? demo.from : square;
      abortDemo();
      const piece = game.pieceAt(real);
      input.selectSquare(real, piece ? `${piece.color}${piece.type}` : null);
    },
    [abortDemo, game, input],
  );

  return {
    fen: game.fen,
    userColor,
    phase,
    
    result,
    feedback,
    mistakes,
    
    revealed,
    
    firstPass,
    
    canHint: hasKeys && (firstPass || exercise),
    
    hinted,
    
    lastMoveMark,
    currentId: historyStepId(phase === 'done' ? moves.length : expectedIdx + 1),
    
    shownPly: phase === 'done' ? moves.length : expectedIdx,
    hasKeys,
    squareStyles: input.squareStyles,
    makeDrop,
    selectSquare,
    
    onInputStart: abortDemo,
    promotion: input.pendingPromotion,
    pickPromotion: input.promote,
    cancelPromotion: input.cancelPromotion,
    revealMove,
    revealSolution,
    reset,
  };
}
