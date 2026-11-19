import { useCallback, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { useMutation } from '@tanstack/react-query';
import { eventsApi, type EventLevel } from '@/api/events';
import { useBoardFlip, type BoardFlipState } from '@/features/board/hooks/use-board-flip';
import { useBoardInput, type BoardInput } from '@/features/board/hooks/use-board-input';
import { useOutcomeSound } from '@/features/board/hooks/use-outcome-sound';
import { useChessGame } from '@/features/board/hooks/use-chess-game';
import type { Side } from '@/features/board/utils/chess-utils';
import { usePlayedHistory } from '@/features/session/hooks/use-played-history';
import type { MoveRecord } from '@/features/session/utils/position-solver';
import { useSubmitEventResult } from './use-events';

export type EventTaskResult = 'solved' | 'retry';


function sansOf(startFen: string, ucis: readonly string[]): string[] {
  const chess = new Chess(startFen);
  return ucis.map((uci) => {
    try {
      const move = chess.move({
        from: uci.slice(0, 2),
        to: uci.slice(2, 4),
        promotion: uci.slice(4, 5) || undefined,
      });
      return move.san;
    } catch {
      return uci;
    }
  });
}


export function useEventTask(
  eventId: string,
  attemptId: string,
  level: EventLevel,
): {
  fen: string;
  turn: Side | null;
  side: Side;
  flip: BoardFlipState;
  input: BoardInput;
  history: ReturnType<typeof usePlayedHistory>;
  hint: string | null;
  hintShown: boolean;
  showHint: () => void;
  canCheck: boolean;
  check: () => void;
  result: EventTaskResult | null;
  checking: boolean;
  failed: boolean;
  solution: string[] | null;
  solutionSans: string[];
  reveal: () => void;
  revealing: boolean;
  solutionFailed: boolean;
  movesCount: number;
} {
  const startFen = level.payload.fen ?? '8/8/8/8/8/8/8/8 w - - 0 1';
  const side: Side = level.payload.userColor === 'black' ? 'b' : 'w';
  const game = useChessGame(startFen);
  const flip = useBoardFlip();
  const playOutcome = useOutcomeSound();
  const startedAt = useRef(Date.now());
  const [hintShown, setHintShown] = useState(false);
  const [result, setResult] = useState<EventTaskResult | null>(null);
  const [solution, setSolution] = useState<string[] | null>(null);

  const records = useMemo<MoveRecord[]>(
    () =>
      game.moveHistory.map((move) => ({
        san: move.san,
        color: move.color,
        uci: `${move.from}${move.to}${move.promotion ?? ''}`,
      })),
    [game.moveHistory],
  );

  const history = usePlayedHistory(startFen, game.fen, records);
  const frozen = history.viewing || result !== null || solution !== null;
  const input = useBoardInput({
    fen: game.fen,
    onMove: (from, to, promotion) => {
      if (frozen) return false;
      return game.play(`${from}${to}${promotion ?? ''}`) !== null;
    },
  });

  const submitResult = useSubmitEventResult(eventId);
  const solutionMutation = useMutation({
    mutationFn: () => eventsApi.solution(eventId, attemptId),
  });

  const hint = level.payload.hints?.moveHint
    ? (sansOf(startFen, [level.payload.hints.moveHint])[0] ?? level.payload.hints.moveHint)
    : null;

  const submit = useCallback(
    (outcome: 'WIN' | 'SKIPPED') => {
      if (frozen || records.length === 0) return;
      submitResult.submit(
        {
          attemptId,
          body: {
            outcome,
            moves: records.map((move) => move.uci),
            hintsUsed: hintShown ? 1 : 0,
            durationMs: Date.now() - startedAt.current,
          },
        },
        {
          onSuccess: (data) => {
            const next = data.accepted && data.levelState === 'COMPLETED' ? 'solved' : 'retry';
            setResult(next);
            playOutcome(next === 'solved' ? 'win' : 'loss');
          },
        },
      );
    },
    [attemptId, frozen, hintShown, playOutcome, records, submitResult],
  );

  const reveal = useCallback(() => {
    if (frozen || !level.payload.showSolution) return;
    solutionMutation.mutate(undefined, {
      onSuccess: (data) => {
        setSolution(data.solution.moves);
        setResult('retry');
        playOutcome('loss');
      },
    });
  }, [frozen, level.payload.showSolution, playOutcome, solutionMutation]);

  return {
    fen: history.fen,
    turn: frozen ? null : game.turn,
    side,
    flip,
    input,
    history,
    hint: hintShown ? hint : null,
    hintShown,
    showHint: () => setHintShown(true),
    canCheck: records.length > 0 && !frozen,
    check: () => submit('WIN'),
    result,
    checking: submitResult.sending,
    failed: submitResult.failed,
    solution,
    solutionSans: solution ? sansOf(startFen, solution) : [],
    reveal,
    revealing: solutionMutation.isPending,
    solutionFailed: solutionMutation.isError,
    movesCount: records.length,
  };
}
