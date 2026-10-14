import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { DrillItem, DrillTopMove } from '@/api/drills';
import { evaluatePosition } from '@/features/analysis/utils/evaluate-position';
import { sanToUci, turnOf, uciToSan, type Side } from '@/features/board/utils/chess-utils';
import { useBoardInput } from '@/features/board/hooks/use-board-input';
import { useChessGame } from '@/features/board/hooks/use-chess-game';
import { isEngineSupported } from '@/features/engine/utils/engine-client';
import { CANDIDATES_POLICY, VERDICT_POLICY } from '@/features/engine/utils/policy';
import { evalAfterMoveCp, lossVsRootCp, scoreToCp } from '@/lib/eval-score';
import {
  CANDIDATES_BUDGET_MS,
  MOVE_DRILL_KINDS,
  VERDICT_BUDGET_MS,
  type EvalCategoryId,
} from '@/features/drills/constants';
import { evalCategoryOf, evalCategoryOfWhitePa } from '@/features/drills/utils/eval';
import { judgeEval, judgeMove, type VerdictSource } from '@/features/drills/utils/verdict';


export interface DrillAnswer {
  correct: boolean;
  score?: number;
  picked?: EvalCategoryId;
  
  pickedPa?: number;
  
  playedUci?: string | null;
  
  verdictSource?: VerdictSource;
  
  revalidate?: { stored: EvalCategoryId; engine: EvalCategoryId } | null;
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
  
  verdictPending: boolean;
  
  engineAssessment: { bestUci: string | null; scoreCp: number | null } | null;
  
  isMoveKind: boolean;
  
  candidates: readonly DrillTopMove[] | null;
  
  sideToMove: Side;
  
  pickCategory: (id: EvalCategoryId) => void;
  
  pickValue: (pa: number) => void;
}


function expectedUcis(item: DrillItem): Set<string> {
  const fen = item.fen ?? '';
  const ucis = new Set<string>();
  if (item.kind === 'INTUITION' && item.topMove) {
    const uci = item.topMove.uci ?? sanToUci(fen, item.topMove.san);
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
  
  const wantsCandidates = item.kind === 'INTUITION';
  const game = useChessGame(item.fen ?? '');
  const [answer, setAnswer] = useState<DrillAnswer | null>(null);
  const [playedUci, setPlayedUci] = useState<string | null>(null);
  const [playedLossCp, setPlayedLossCp] = useState<number | null>(null);
  const [verdictPending, setVerdictPending] = useState(false);
  const [candidates, setCandidates] = useState<readonly DrillTopMove[] | null>(null);
  const [engineAssessment, setEngineAssessment] = useState<{
    bestUci: string | null;
    scoreCp: number | null;
  } | null>(null);
  
  const answeringRef = useRef(false);

  
  const sideToMove: Side = item.colorToMove ?? turnOf(item.fen ?? '');
  const cardFen = item.fen ?? '';

  
  const expected = useMemo(() => expectedUcis(item), [item]);
  const expectedCategory = useMemo(() => evalCategoryOf(item.evaluation ?? 0), [item.evaluation]);

  const handleMove = useCallback(
    (from: string, to: string, promotion?: string): boolean => {
      if (answeringRef.current || !isMoveKind) return false;
      const uci = `${from}${to}${promotion ?? ''}`;
      if (game.tryMove(uci) === null) return false;
      const played = game.play(uci);
      if (!played) return false;

      answeringRef.current = true;
      setPlayedUci(uci);

      
      
      const matchesReference = expected.has(uci);
      if (matchesReference) {
        const result: DrillAnswer = { correct: true, playedUci: uci, verdictSource: 'server' };
        setAnswer(result);
        onAnswer(result);
      } else {
        setVerdictPending(true);
      }

      
      
      
      void (async () => {
        const [root, after] = await Promise.all([
          evaluatePosition(cardFen, VERDICT_POLICY, VERDICT_BUDGET_MS),
          evaluatePosition(played.after, VERDICT_POLICY, VERDICT_BUDGET_MS),
        ]);
        const lossCp =
          root === null || after === null
            ? null
            : lossVsRootCp(scoreToCp(root.score), evalAfterMoveCp(after));
        setPlayedLossCp(lossCp);
        
        
        setEngineAssessment({
          bestUci: root?.pv[0] ?? null,
          scoreCp: scoreToCp(root?.score ?? null),
        });
        
        
        
        
        if (wantsCandidates) {
          void (async () => {
            const lines = await evaluatePosition(cardFen, CANDIDATES_POLICY, CANDIDATES_BUDGET_MS);
            const list = (lines?.lines ?? [])
              .slice(0, CANDIDATES_POLICY.multiPv)
              .flatMap((line) => {
                const uci = line.pv[0];
                const cp = scoreToCp(line.score);
                if (!uci || cp === null) return [];
                const san = uciToSan(cardFen, uci);
                return san ? [{ san, uci, evaluation: cp }] : [];
              });
            
            if (list.length > 0) setCandidates(list);
          })();
        }
        if (matchesReference) return;

        const verdict = judgeMove({
          playedUci: uci,
          expected,
          engineBestUci: root?.pv[0] ?? null,
          lossCp,
        });
        setVerdictPending(false);
        const result: DrillAnswer = {
          correct: verdict.correct,
          playedUci: uci,
          verdictSource: verdict.source,
        };
        setAnswer(result);
        onAnswer(result);
      })();

      return true;
    },
    [cardFen, expected, game, isMoveKind, onAnswer, wantsCandidates],
  );

  const pickEval = useCallback(
    (id: EvalCategoryId, pickedPa: number | null) => {
      if (answeringRef.current || isMoveKind) return;
      answeringRef.current = true;
      setVerdictPending(true);

      
      
      void (async () => {
        const evaluation = await evaluatePosition(cardFen, VERDICT_POLICY, VERDICT_BUDGET_MS);
        const engineCp = evaluation ? scoreToCp(evaluation.score) : null;
        const engineCategory = engineCp === null ? null : evalCategoryOf(engineCp).id;
        const verdict = judgeEval({
          picked: id,
          stored: expectedCategory.id,
          engineCategory,
        });

        setVerdictPending(false);
        const result: DrillAnswer = {
          correct: verdict.correct,
          score: verdict.score,
          picked: id,
          verdictSource: verdict.source,
          revalidate:
            verdict.revalidate && verdict.engineCategory
              ? { stored: expectedCategory.id, engine: verdict.engineCategory }
              : null,
        };
        
        if (pickedPa !== null) result.pickedPa = pickedPa;
        setAnswer(result);
        onAnswer(result);
      })();
    },
    [cardFen, expectedCategory.id, isMoveKind, onAnswer],
  );

  const pickCategory = useCallback((id: EvalCategoryId) => pickEval(id, null), [pickEval]);

  
  const pickValue = useCallback(
    (pa: number) => pickEval(evalCategoryOfWhitePa(pa, sideToMove).id, pa),
    [pickEval, sideToMove],
  );

  const input = useBoardInput({ fen: game.fen, onMove: handleMove });

  
  
  
  
  useEffect(() => {
    if (!isEngineSupported() || !cardFen) return;
    void evaluatePosition(cardFen, VERDICT_POLICY, VERDICT_BUDGET_MS);
  }, [cardFen]);

  return {
    fen: game.fen,
    squareStyles: input.squareStyles,
    selectedFrom: input.selectedFrom,
    makeDrop: input.makeDrop,
    selectSquare: input.selectSquare,
    answer,
    playedUci,
    playedLossCp,
    verdictPending,
    engineAssessment,
    candidates,
    isMoveKind,
    sideToMove,
    pickCategory,
    pickValue,
  };
}
