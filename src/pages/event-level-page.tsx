import { ArrowLeft } from '@phosphor-icons/react';
import { useCallback, useMemo, useRef } from 'react';
import { Link, useLocation, useRoute } from 'wouter';
import type { Bot } from '@/api/bots';
import type { EventLevelDetail, EventResultRequest } from '@/api/events';
import type { SolvedAttempt } from '@/features/session/utils/position-solver';
import { Button, buttonVariants } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { AreaLoader } from '@/components/ui/loader';
import { PositionBoardBody } from '@/features/session/components/position-player';
import { PlaygroundFightBoard } from '@/features/playground/components/playground-fight';
import { bossOfBot } from '@/features/playground/utils/boss-profile';
import type { FightOutcome } from '@/features/playground/utils/outcome';
import { useEvent, useEventLevel, useSubmitEventResult } from '@/features/events/hooks/use-events';
import { eventHref } from '@/features/events/constants';
import { START_FEN } from '@/lib/board-setup';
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


function EventBotLevel({
  eventId,
  attemptId,
  level,
  eventTitle,
}: {
  eventId: string;
  attemptId: string;
  level: EventLevelDetail;
  eventTitle: string | undefined;
}) {
  const [, navigate] = useLocation();
  const result = useSubmitEventResult(eventId);
  const submitted = useRef(false);

  const boss = useMemo(() => {
    if (!level.bot) return null;
    const bot: Bot = {
      id: level.bot.id,
      name: level.bot.name,
      description: level.intro,
      elo: level.bot.rating,
      fen: START_FEN,
      side: 'BLACK',
      timeControl: null,
      coverUrl: level.bot.avatarUrl,
    };
    return bossOfBot(bot, 3);
  }, [level.bot, level.intro]);

  const handleOutcome = useCallback(
    (outcome: FightOutcome) => {
      if (outcome.kind !== 'win' || submitted.current) return;
      submitted.current = true;
      result.submit({
        attemptId,
        body: {
          outcome: 'WIN',
          moves: [],
          hintsUsed: 0,
          durationMs: 0,
        },
      });
    },
    [attemptId, result.submit],
  );

  if (!boss) return null;

  const exit = {
    label: STR.events.backToEvent,
    onExit: () => navigate(eventHref(eventId)),
  };

  return (
    <PlaygroundFightBoard
      boss={boss}
      exit={exit}
      header={
        <p className="text-[13px] text-ink-3">
          {eventTitle ?? STR.events.title} · {STR.events.levelTitle} {level.index}
        </p>
      }
      showNextBoss={false}
      winActions={
        <Link
          href={eventHref(eventId)}
          className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
        >
          {STR.events.backToEvent}
        </Link>
      }
      onOutcome={handleOutcome}
    />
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

  if (level.type === 'BOT' && level.bot) {
    return (
      <EventBotLevel
        eventId={eventId}
        attemptId={attemptId}
        level={level}
        eventTitle={event?.title}
      />
    );
  }

  if (!level.position) {
    return (
      <div className="flex flex-col items-start gap-3">
        <BackToEvent eventId={eventId} />
        <p role="alert" className="text-sm text-miss-text">
          {STR.events.levelError}
        </p>
      </div>
    );
  }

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
