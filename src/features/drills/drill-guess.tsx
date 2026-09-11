import { useCallback } from 'react';
import type { DrillItem } from '@/api/drills';
import { Button } from '@/components/ui/button';
import { InteractiveBoard } from '@/features/board/interactive-board';
import { BOARD_THEMES } from '@/features/board-prefs/constants';
import { useBoardPrefs } from '@/features/board-prefs/use-board-prefs';
import { STR } from '@/ui/strings';
import { DrillNotice } from './drill-notice';
import { GameMeta } from './game-meta';
import { useDrillAttempt } from './use-drill-attempt';
import { useGuessRun } from './use-guess-run';
import type { GuessCounters } from './guess-moves';


function GuessCounters({
  counters,
  moveNumber,
  totalMoves,
}: {
  counters: GuessCounters;
  moveNumber: number;
  totalMoves: number;
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className="tabular text-xs text-ink-faint">
        {STR.drills.guessProgress}: {moveNumber} / {totalMoves}
      </p>
      <dl className="grid grid-cols-2 gap-2 text-sm">
        <div className="flex flex-col gap-1 rounded-md border border-border bg-surface-2/60 px-2 py-1.5">
          <dt className="text-xs text-ink-faint">{STR.drills.guessMovesPlayed}</dt>
          <dd className="tabular font-medium text-ink">{counters.movesPlayed}</dd>
        </div>
        <div className="flex flex-col gap-1 rounded-md border border-border bg-surface-2/60 px-2 py-1.5">
          <dt className="text-xs text-ink-faint">{STR.drills.guessYourGoodMoves}</dt>
          <dd className="tabular font-medium text-ink">{counters.yourGoodMoves}</dd>
        </div>
        <div className="flex flex-col gap-1 rounded-md border border-border bg-surface-2/60 px-2 py-1.5">
          <dt className="text-xs text-ink-faint">{STR.drills.guessPlayerGoodMoves}</dt>
          <dd className="tabular font-medium text-ink">{counters.playerGoodMoves}</dd>
        </div>
        <div className="flex flex-col gap-1 rounded-md border border-border bg-surface-2/60 px-2 py-1.5">
          <dt className="text-xs text-ink-faint">{STR.drills.guessSameMoves}</dt>
          <dd className="tabular font-medium text-ink">{counters.sameMoves}</dd>
        </div>
      </dl>
    </div>
  );
}


function DrillGuessBody({ item }: { item: DrillItem }) {
  const { prefs } = useBoardPrefs();
  const theme = BOARD_THEMES[prefs.themeId];
  const attempt = useDrillAttempt(item.kind);

  const handleFinish = useCallback(
    (counters: GuessCounters) => {
      attempt.mutate({ id: item.id, body: counters });
    },
    [attempt, item.id],
  );

  const run = useGuessRun(item, handleFinish);

  if (run.status === 'unsupported') {
    return <DrillNotice text={STR.drills.guessUnsupported} />;
  }

  
  if (run.status === 'empty') {
    return <DrillNotice text={STR.drills.guessEmpty} />;
  }

  const finished = run.status === 'finished';

  return (
    <div className="flex flex-col items-start gap-4 lg:flex-row">
      <div className="flex w-full max-w-[560px] flex-col gap-3">
        <InteractiveBoard
          fen={run.fen}
          orientation={run.orientation}
          squareStyles={run.squareStyles}
          lightSquare={theme.light}
          darkSquare={theme.dark}
          showNotation={prefs.showNotation}
          onPieceDrop={run.makeDrop}
          onSquareClick={run.selectSquare}
        />
        {run.status === 'analyzing' ? (
          <p role="status" className="text-sm text-ink-muted">
            {STR.drills.guessAnalyzing}
          </p>
        ) : null}
        {run.failed ? (
          <p role="alert" className="text-sm text-danger">
            {STR.drills.guessAnalyzeError}
          </p>
        ) : null}
      </div>

      <div className="flex w-full flex-col gap-3 lg:w-72">
        <p className="text-sm text-ink-muted">{STR.drills.guessHint}</p>
        <p className="text-xs text-ink-faint">
          {run.playerColor === 'w' ? STR.drills.guessPlayWhite : STR.drills.guessPlayBlack}
        </p>
        {item.game ? <GameMeta game={item.game} showResult={finished} /> : null}
        <GuessCounters
          counters={run.counters}
          moveNumber={run.moveNumber}
          totalMoves={run.totalMoves}
        />
        {finished ? (
          <>
            <p
              role="alert"
              className="rounded-md border border-success/30 bg-success/10 px-3 py-2 text-sm font-medium text-success"
            >
              {STR.drills.guessFinished}
            </p>
            {attempt.isError ? (
              <>
                <p role="alert" className="text-sm text-danger">
                  {STR.drills.attemptError}
                </p>
                <Button
                  type="button"
                  disabled={attempt.isPending}
                  onClick={() => attempt.mutate({ id: item.id, body: run.counters })}
                >
                  {STR.common.retry}
                </Button>
              </>
            ) : (
              <p className="text-sm text-ink-muted">
                {attempt.isPending ? STR.drills.guessSending : STR.drills.guessSubmitted}
              </p>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}


export function DrillGuess({ item }: { item: DrillItem }) {
  return <DrillGuessBody item={item} />;
}
