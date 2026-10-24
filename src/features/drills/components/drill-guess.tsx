import { useCallback, useEffect, useMemo, type ReactNode } from 'react';
import { LoaderCircle } from 'lucide-react';
import type { DrillColor, DrillItem } from '@/api/drills';
import { Button } from '@/components/ui/button';
import { BoardLayout } from '@/features/board/components/board-layout';
import { orientationForSide, turnOf } from '@/features/board/utils/chess-utils';
import { useBoardFlip } from '@/features/board/hooks/use-board-flip';
import { InteractiveBoard } from '@/features/board/components/interactive-board';
import { useBoardPrefs } from '@/features/board-prefs/hooks/use-board-prefs';
import { useBoardLook } from '@/features/board-prefs/hooks/use-board-look';
import { HistoryPanel } from '@/features/board/components/history-panel';
import { markupArrows, markupSquareStyles } from '@/features/board/utils/markup-styles';
import { usePlayedHistory } from '@/features/session/hooks/use-played-history';
import { TaskBack } from '@/features/task-actions/components/task-back';
import type { TaskExit } from '@/features/task-actions/constants';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { VERDICT_REGION_CLASS } from '@/ui/tone';
import { DrillNotice } from './drill-notice';
import { GameMeta } from './game-meta';
import { GuessLastMove } from './guess-last-move';
import { GuessSummary } from './guess-summary';
import type { GuessCounters } from '@/features/drills/utils/guess-moves';
import { useDrillAttempt } from '@/features/drills/hooks/use-drill-attempt';
import { useGuessRun } from '@/features/drills/hooks/use-guess-run';
import { useReportAutoscroll } from '@/features/drills/hooks/use-report-autoscroll';


function DrillGuessBody({
  item,
  onNext,
  exit,
  header,
  source = 'pool',
  filter,
}: {
  item: DrillItem;
  onNext: () => void;
  
  exit: TaskExit;
  
  header?: ReactNode;
  
  source?: 'pool' | 'custom';
  
  filter?: { player?: string | null; color?: DrillColor | null };
}) {
  const { prefs } = useBoardPrefs();
  const look = useBoardLook();
  const attempt = useDrillAttempt(item.kind);
  const custom = source === 'custom';

  const handleFinish = useCallback(
    (counters: GuessCounters) => {
      
      if (custom) return;
      attempt.mutate({ id: item.id, body: counters });
    },
    [attempt, custom, item.id],
  );

  const run = useGuessRun(item, handleFinish, filter);
  
  const flip = useBoardFlip();
  
  const finished = run.status === 'finished';
  
  const notes = useMemo(() => (finished ? run.notes : undefined), [finished, run.notes]);
  
  const history = usePlayedHistory(run.startFen, run.fen, run.moves, run.prefix, notes);
  
  const markupArrowsOfBoard = useMemo(() => markupArrows(history.markup), [history.markup]);
  const markupStyles = useMemo(() => markupSquareStyles(history.markup), [history.markup]);
  if (run.status === 'unsupported') {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <DrillNotice text={STR.drills.guessUnsupported} />
      </div>
    );
  }

  
  if (run.status === 'empty') {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <DrillNotice text={STR.drills.guessEmpty} />
      </div>
    );
  }

  
  const phase = run.status === 'analyzing' || run.status === 'showing' ? run.status : null;
  
  const busy = phase !== null;
  
  const frozen = busy || history.viewing;
  
  const skipped = finished && run.counters.movesPlayed === 0;
  
  const reportRef = useReportAutoscroll(finished && !skipped);

  useEffect(() => {
    
    
    if (custom || !skipped || (!attempt.isSuccess && !attempt.isError)) return;
    onNext();
  }, [attempt.isError, attempt.isSuccess, custom, onNext, skipped]);

  return (
    <div className="flex flex-col gap-6">
      <BoardLayout
        header={header}
        
        back={<TaskBack exit={exit} />}
        
        meta={item.game ? <GameMeta game={item.game} /> : null}
        turn={finished ? null : turnOf(history.fen)}
        
        turnSpace
        flip={flip}
        board={
          <InteractiveBoard
            fen={history.fen}
            
            arrows={markupArrowsOfBoard}
            lastMove={history.lastMove}
            
            orientation={orientationForSide(run.playerColor, flip.flipped)}
            
            
            squareStyles={history.viewing ? markupStyles : { ...run.squareStyles, ...markupStyles }}
            look={look}
            showNotation={prefs.showNotation}
            
            busy={busy}
            onPieceDrop={frozen ? undefined : run.makeDrop}
            onSquareClick={frozen ? undefined : run.selectSquare}
          />
        }
        panel={
          <>
            
            {phase ? (
              <p
                role="status"
                aria-busy="true"
                className="flex items-center gap-2 text-sm text-live-text"
              >
                <LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin" />
                {phase === 'showing' ? STR.drills.guessShowing : STR.drills.guessAnalyzing}
              </p>
            ) : null}
            {run.failed ? (
              <p role="alert" className="text-sm text-miss-text">
                {STR.drills.guessAnalyzeError}
              </p>
            ) : null}
            
            {run.lastMove && !finished ? (
              <GuessLastMove record={run.lastMove} phase={phase} />
            ) : null}
            <HistoryPanel
              list={{
                tokens: history.tokens,
                currentId: history.currentId,
                onJump: history.jumpTo,
              }}
              nav={{
                canPrev: history.canPrev,
                canNext: history.canNext,
                onStart: history.toStart,
                onPrev: history.toPrev,
                onNext: history.toNext,
                onEnd: history.toEnd,
                
                counter: `${STR.drills.guessProgress}: ${run.moveNumber} / ${run.totalMoves}`,
              }}
            />
            {history.viewing ? (
              <p role="status" className="text-[13px] text-hint-text">
                {STR.session.historyViewing}
              </p>
            ) : null}
            
            
            <Button
              type="button"
              
              variant={finished ? 'default' : 'caution'}
              size="sm"
              className="self-start"
              
              disabled={!custom && finished && attempt.isPending}
              onClick={finished ? onNext : run.finish}
            >
              {finished
                ? custom
                  ? STR.drills.guessRestart
                  : STR.drills.guessNextGame
                : STR.drills.guessFinish}
            </Button>

            
            {!finished && run.counters.movesPlayed === 0 ? (
              <p className="text-[13px] text-ink-2">{STR.drills.guessSkipPrice}</p>
            ) : null}

            
            {finished && !skipped ? (
              custom ? (
                <p className="text-sm text-ink-2">{STR.drills.guessCustomNote}</p>
              ) : attempt.isError ? (
                <>
                  <p role="alert" className="text-sm text-miss-text">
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
                <p className="text-sm text-ink-2">
                  {attempt.isPending ? STR.drills.guessSending : STR.drills.guessSubmitted}
                </p>
              )
            ) : null}
          </>
        }
        
        below={
          finished && !skipped ? (
            
            <div ref={reportRef} className="flex flex-col gap-2">
              <p
                role="alert"
                className={cn(
                  'rounded-md border px-3 py-2 text-sm font-medium',
                  VERDICT_REGION_CLASS.success,
                )}
              >
                {STR.drills.guessFinished}
              </p>
              <GuessSummary
                counters={run.counters}
                records={run.records}
                estimate={run.estimate}
                completed={run.completed}
              />
            </div>
          ) : null
        }
      />
    </div>
  );
}


export function DrillGuess({
  item,
  onNext,
  exit,
  header,
  source,
  filter,
}: {
  item: DrillItem;
  onNext: () => void;
  exit: TaskExit;
  header?: ReactNode;
  
  source?: 'pool' | 'custom';
  
  filter?: { player?: string | null; color?: DrillColor | null };
}) {
  return (
    <DrillGuessBody
      item={item}
      onNext={onNext}
      exit={exit}
      header={header}
      source={source}
      filter={filter}
    />
  );
}
