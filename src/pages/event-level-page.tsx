import { ArrowLeft, Robot } from '@phosphor-icons/react';
import { useRef } from 'react';
import { Link, useLocation, useRoute } from 'wouter';
import type { EventResultRequest } from '@/api/events';
import type { SolvedAttempt } from '@/features/session/utils/position-solver';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { AreaLoader } from '@/components/ui/loader';
import { PositionBoardBody } from '@/features/session/components/position-player';
import { useEvent, useEventLevel, useSubmitEventResult } from '@/features/events/hooks/use-events';
import { eventHref, eventsHref } from '@/features/events/constants';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


function outcomeOf(attempt: SolvedAttempt): EventResultRequest['outcome'] {
  if (attempt.result === 'SKIPPED') return 'SKIPPED';
  if (attempt.result.startsWith('SOLVED')) return 'WIN';
  return 'LOSS';
}

function BackToEvent({ eventId }: { eventId: string }) {
  return (
    <Link
      href={eventHref(eventId)}
      className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'self-start')}
    >
      <ArrowLeft aria-hidden="true" />
      {STR.events.backToEvent}
    </Link>
  );
}


function BotLevelStub({ eventId }: { eventId: string }) {
  return (
    <div className="flex flex-col gap-4">
      <BackToEvent eventId={eventId} />
      <Card>
        <CardContent className="flex flex-col items-start gap-3 py-6">
          <span className="grid size-10 place-items-center rounded-lg bg-surface-2 text-ink-2">
            <Robot aria-hidden="true" className="size-5" />
          </span>
          <p className="text-sm text-ink-2">{STR.events.botSoon}</p>
          <Link
            href={eventsHref()}
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
          >
            {STR.events.backToEvents}
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}


function EventLevelBody({ eventId, levelId }: { eventId: string; levelId: string }) {
  const [, navigate] = useLocation();
  const levelQuery = useEventLevel(eventId, levelId);
  const eventQuery = useEvent(eventId);
  const result = useSubmitEventResult(eventId);
  const submitted = useRef(false);

  if (levelQuery.isLoading) return <AreaLoader />;

  if (levelQuery.isError || !levelQuery.data) {
    return (
      <div className="flex flex-col items-start gap-3">
        <BackToEvent eventId={eventId} />
        <p role="alert" className="text-sm text-miss-text">
          {STR.events.levelError}
        </p>
        <Button variant="outline" size="sm" onClick={() => void levelQuery.refetch()}>
          {STR.common.retry}
        </Button>
      </div>
    );
  }

  const { attemptId, level } = levelQuery.data;
  const event = eventQuery.data;

  if (!level.position) return <BotLevelStub eventId={eventId} />;

  const header = (
    <PageHeader
      compact
      title={level.title}
      description={level.intro}
      meta={
        event
          ? `${event.title} · ${STR.events.levelTitle} ${level.index} ${STR.events.of} ${event.levelsTotal}`
          : undefined
      }
    />
  );

  const submit = (attempt: SolvedAttempt) => {
    if (submitted.current) return;
    submitted.current = true;
    result.submit({
      attemptId,
      body: {
        outcome: outcomeOf(attempt),
        moves: [],
        hintsUsed: attempt.hintPieceUsed || attempt.hintMoveUsed ? 1 : 0,
        durationMs: Math.max(0, Math.round(attempt.timeSpentSeconds * 1000)),
      },
    });
  };

  return (
    <PositionBoardBody
      key={level.id}
      position={level.position}
      header={header}
      onAttempt={submit}
      onNext={() => navigate(eventHref(eventId))}
      allowSkip
      moves="nav"
      exit={{
        label: STR.events.backToEvent,
        onExit: () => navigate(eventHref(eventId)),
      }}
      send={{
        status: result.sending ? 'sending' : result.failed ? 'failed' : 'idle',
        sending: STR.events.sending,
        error: result.failed ? STR.events.resultError : null,
        onRetry: () => {
          submitted.current = false;
          result.retry();
        },
      }}
    />
  );
}


export function EventLevelPage() {
  const [, params] = useRoute(ROUTES.eventLevel);
  const eventId = params?.eventId;
  const levelId = params?.levelId;

  if (!eventId || !levelId) return <AreaLoader />;

  return <EventLevelBody eventId={eventId} levelId={levelId} />;
}
