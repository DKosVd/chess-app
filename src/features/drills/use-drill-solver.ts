import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import type { DrillItem } from '@/api/drills';
import { sanToUci, turnOf, type Side } from '@/features/board/chess-utils';
import { useChessGame } from '@/features/board/use-chess-game';
import { useBoardInput } from '@/features/board/use-board-input';
import { analyzePosition, isEngineSupported } from '@/features/engine/engine-client';
import { VERDICT_POLICY } from '@/features/engine/policy';
import { evalAfterMoveCp, lossVsRootCp } from '@/lib/eval-score';
import { rememberEvaluation } from '@/features/analysis/eval-cache';
import { CARD_REVIEW_BUDGET_MS, MOVE_DRILL_KINDS, type EvalCategoryId } from './constants';
import { evalCategoryOf, evalCategoryOfWhitePa, evalScore } from './eval';


let engineWarmed = false;


export interface DrillAnswer {
  correct: boolean;
  score?: number;
  picked?: EvalCategoryId;
  
  pickedPa?: number;
  
  playedUci?: string | null;
}

export interface DrillSolver {
  fen: string;
  squareStyles: Record<string, CSSProperties>;
  selectedFrom: string | null;
  makeDrop: (from: string, to: string, pieceType: string) => boolean;
  selectSquare: (square: string, pieceType: string | null) => void;
  answer: DrillAnswer | null;
  
  playedUci: string | null;
  
  playedLossCp: number | null;
  
  isMoveKind: boolean;
  
  sideToMove: Side;
  
  orientation: 'white' | 'black';
  
  pickCategory: (id: EvalCategoryId) => void;
  
  pickValue: (pa: number) => void;
}

 function expectedUcis(item: DrillItem): Set<string> {
  const fen = item.fen ?? '';
  const ucis = new Set<string>();
  if (item.kind === 'STORM' && item.topMove) {
    const uci = sanToUci(fen, item.topMove);
    if (uci) ucis.add(uci);
  }
  if (item.kind === 'QUIET') {
    for (const move of item.topMoves ?? []) {
      const uci = move.uci ?? sanToUci(fen, move.san);
      if (uci) ucis.add(uci);
    }
  }
  return ucis;
}


export function useDrillSolver(
  item: DrillItem,
  onAnswer: (answer: DrillAnswer) => void,
): DrillSolver {
  const isMoveKind = MOVE_DRILL_KINDS.includes(item.kind);
  const game = useChessGame(item.fen ?? '');
  const [answer, setAnswer] = useState<DrillAnswer | null>(null);
  const [playedUci, setPlayedUci] = useState<string | null>(null);
  const [playedLossCp, setPlayedLossCp] = useState<number | null>(null);

  
  const sideToMove: Side = item.colorToMove ?? turnOf(item.fen ?? '');
  const orientation: 'white' | 'black' = sideToMove === 'b' ? 'black' : 'white';

  
  const expected = useMemo(() => expectedUcis(item), [item]);
  const expectedCategory = useMemo(() => evalCategoryOf(item.evaluation ?? 0), [item.evaluation]);

  const handleMove = useCallback(
    (from: string, to: string, promotion?: string): boolean => {
      if (answer || !isMoveKind) return false;
      const uci = `${from}${to}${promotion ?? ''}`;
      if (game.tryMove(uci) === null) return false;
      const played = game.play(uci);
      if (!played) return false;

      const result: DrillAnswer = { correct: expected.has(uci), playedUci: uci };
      setPlayedUci(uci);
      setAnswer(result);
      onAnswer(result);

      
      
      
      
      if (item.kind === 'STORM' && item.evaluation != null && isEngineSupported()) {
        const handle = analyzePosition({
          fen: played.after,
          limit: VERDICT_POLICY.limit,
          multiPv: VERDICT_POLICY.multiPv,
          options: { Hash: VERDICT_POLICY.hashMb },
        });
        const budget = window.setTimeout(() => handle.cancel(), CARD_REVIEW_BUDGET_MS);
        void handle.promise
          .then((evaluation) => {
            if (!evaluation.complete) return;
            
            
            rememberEvaluation(played.after, VERDICT_POLICY, evaluation);
            const loss = lossVsRootCp(item.evaluation ?? null, evalAfterMoveCp(evaluation));
            if (loss !== null) setPlayedLossCp(loss);
          })
          .catch(() => {
            
          })
          .finally(() => window.clearTimeout(budget));
      }
      return true;
    },
    [answer, expected, game, isMoveKind, item.evaluation, item.kind, onAnswer],
  );

  const pickEval = useCallback(
    (id: EvalCategoryId, pickedPa: number | null) => {
      if (answer || isMoveKind) return;
      const score = evalScore(id, expectedCategory.id);
      const result: DrillAnswer = { correct: score === 1, score, picked: id };
      
      if (pickedPa !== null) result.pickedPa = pickedPa;
      setAnswer(result);
      onAnswer(result);
    },
    [answer, expectedCategory.id, isMoveKind, onAnswer],
  );

  const pickCategory = useCallback((id: EvalCategoryId) => pickEval(id, null), [pickEval]);

  
  const pickValue = useCallback(
    (pa: number) => pickEval(evalCategoryOfWhitePa(pa, sideToMove).id, pa),
    [pickEval, sideToMove],
  );

  const input = useBoardInput({ fen: game.fen, onMove: handleMove });

  
  
  
  
  useEffect(() => {
    if (item.kind !== 'STORM' || engineWarmed || !isEngineSupported()) return;
    engineWarmed = true;
    void analyzePosition({
      fen: item.fen ?? '',
      limit: VERDICT_POLICY.limit,
      multiPv: VERDICT_POLICY.multiPv,
      options: { Hash: VERDICT_POLICY.hashMb },
    }).promise.catch(() => {
      
    });
  }, [item.fen, item.kind]);

  return {
    fen: game.fen,
    squareStyles: input.squareStyles,
    selectedFrom: input.selectedFrom,
    makeDrop: input.makeDrop,
    selectSquare: input.selectSquare,
    answer,
    playedUci,
    playedLossCp,
    isMoveKind,
    sideToMove,
    orientation,
    pickCategory,
    pickValue,
  };
}
