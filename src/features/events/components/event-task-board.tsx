import { Lightbulb, SealCheck, Eye } from '@phosphor-icons/react';
import { Link, useLocation } from 'wouter';
import type { EventLevel } from '@/api/events';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { BoardLayout } from '@/features/board/components/board-layout';
import { HistoryPanel } from '@/features/board/components/history-panel';
import { InteractiveBoard } from '@/features/board/components/interactive-board';
import { orientationForSide } from '@/features/board/utils/chess-utils';
import { eventHref } from '@/features/events/constants';
import { useEventTask } from '@/features/events/hooks/use-event-task';
import { useBoardLook } from '@/features/board-prefs/hooks/use-board-look';
import { useBoardPrefs } from '@/features/board-prefs/hooks/use-board-prefs';
import { TaskBack } from '@/features/task-actions/components/task-back';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


function EventTaskHeader({
  level,
  eventTitle,
}: {
  level: EventLevel;
  eventTitle: string | undefined;
}) {
  return (
    <PageHeader
      compact
      title={level.title}
      description={level.intro ?? undefined}
      meta={eventTitle ? `${eventTitle} · ${STR.events.levelTitle} ${level.index}` : undefined}
    />
  );
}


export function EventTaskBoard({
  eventId,
  attemptId,
  level,
  eventTitle,
  onRetry,
}: {
  eventId: string;
  attemptId: string;
  level: EventLevel;
  eventTitle: string | undefined;
  onRetry: () => void;
}) {
  const [, navigate] = useLocation();
  const { prefs } = useBoardPrefs();
  const look = useBoardLook();
  const task = useEventTask(eventId, attemptId, level);
  const exit = {
    label: STR.events.backToEvent,
    onExit: () => navigate(eventHref(eventId)),
  };

  const showSolution = level.payload.showSolution === true;
  const hintsAllowed = (level.payload.hints?.allowed ?? 0) > 0;

  return (
    <BoardLayout
      header={<EventTaskHeader level={level} eventTitle={eventTitle} />}
      back={<TaskBack exit={exit} />}
      turn={task.turn}
      turnSpace
      flip={task.flip}
      listView
      board={
        <InteractiveBoard
          fen={task.fen}
          lastMove={task.history.lastMove}
          orientation={orientationForSide(task.side, task.flip.flipped)}
          squareStyles={task.turn ? task.input.squareStyles : undefined}
          look={look}
          showNotation={prefs.showNotation}
          onPieceDrop={task.turn ? task.input.makeDrop : undefined}
          onSquareClick={task.turn ? task.input.selectSquare : undefined}
          promotion={task.turn ? task.input.pendingPromotion : null}
          onPromotionPick={task.input.promote}
          onPromotionCancel={task.input.cancelPromotion}
        />
      }
      panel={
        <>
          <HistoryPanel
            list={{
              tokens: task.history.tokens,
              currentId: task.history.currentId,
              onJump: task.history.jumpTo,
            }}
            nav={{
              canPrev: task.history.canPrev,
              canNext: task.history.canNext,
              onStart: task.history.toStart,
              onPrev: task.history.toPrev,
              onNext: task.history.toNext,
              onEnd: task.history.toEnd,
            }}
          />

          {task.history.viewing ? (
            <p role="status" className="text-[13px] text-hint-text">
              {STR.playground.viewingHint}
            </p>
          ) : null}

          {task.hint ? (
            <div className="rounded-md bg-surface-2 px-3 py-2 text-[13px] text-ink-2">
              <p className="font-medium text-ink">{STR.events.hintTitle}</p>
              <p className="mt-1">{task.hint}</p>
            </div>
          ) : null}

          {task.solution ? (
            <div className="rounded-md bg-surface-2 px-3 py-2 text-[13px] text-ink-2">
              <p className="font-medium text-ink">{STR.events.solutionTitle}</p>
              <ol className="mt-1 flex flex-wrap gap-x-2 gap-y-1">
                {task.solutionSans.map((move, index) => (
                  <li key={`${move}-${index}`} className="figure">
                    {move}
                  </li>
                ))}
              </ol>
            </div>
          ) : null}

          {task.result === 'solved' ? (
            <p role="status" className="flex items-start gap-2 text-sm text-ink">
              <SealCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-gold-text" />
              {STR.events.solved}
            </p>
          ) : null}

          {task.result === 'retry' ? (
            <p role="status" className="text-sm text-ink-2">
              {task.solution ? STR.events.solutionViewed : STR.events.notSolved}
            </p>
          ) : null}

          {task.failed ? (
            <p role="alert" className="text-sm text-miss-text">
              {STR.events.resultError}
            </p>
          ) : null}

          {task.solutionFailed ? (
            <p role="alert" className="text-sm text-miss-text">
              {STR.events.solutionError}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2">
            {task.result === 'solved' ? (
              <Link
                href={eventHref(eventId)}
                className={cn(
                  'text-sm font-medium text-accent-text underline-offset-4 hover:underline',
                )}
              >
                {STR.events.backToEvent}
              </Link>
            ) : null}

            {task.result === 'retry' ? (
              <Button variant="outline" size="sm" onClick={onRetry}>
                {STR.events.retry}
              </Button>
            ) : null}

            {!task.result ? (
              <>
                <Button size="sm" onClick={task.check} disabled={!task.canCheck || task.checking}>
                  {task.checking ? STR.events.checking : STR.events.check}
                </Button>
                {hintsAllowed && !task.hintShown ? (
                  <Button variant="outline" size="sm" onClick={task.showHint}>
                    <Lightbulb aria-hidden="true" />
                    {STR.events.hint}
                  </Button>
                ) : null}
                {showSolution ? (
                  <Button variant="ghost" size="sm" onClick={task.reveal} disabled={task.revealing}>
                    <Eye aria-hidden="true" />
                    {STR.events.showSolution}
                  </Button>
                ) : null}
              </>
            ) : null}
          </div>

          {!task.result && task.movesCount === 0 ? (
            <p className="text-[13px] text-hint-text">{STR.events.noMoves}</p>
          ) : null}
        </>
      }
    />
  );
}
