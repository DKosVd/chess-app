import { ArrowLeft } from '@phosphor-icons/react';
import { useCallback, useMemo, useRef } from 'react';
import { Link, useLocation, useRoute } from 'wouter';
import type { Bot } from '@/api/bots';
import type { EventLevel } from '@/api/events';
import { Button, buttonVariants } from '@/components/ui/button';
import { AreaLoader } from '@/components/ui/loader';
import { EventTaskBoard } from '@/features/events/components/event-task-board';
import { PlaygroundFightBoard } from '@/features/playground/components/playground-fight';
import { bossOfBot } from '@/features/playground/utils/boss-profile';
import type { FightOutcome } from '@/features/playground/utils/outcome';
import { useEvent, useEventLevel, useSubmitEventResult } from '@/features/events/hooks/use-events';
import { eventHref } from '@/features/events/constants';
import { START_FEN } from '@/lib/board-setup';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';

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
  level: EventLevel;
  eventTitle: string | undefined;
}) {
  const [, navigate] = useLocation();
  const result = useSubmitEventResult(eventId);
  const submitted = useRef(false);
  const bot = level.payload.bot;

  const boss = useMemo(() => {
    if (!bot) return null;
    const eventBot: Bot = {
      id: bot.id,
      name: bot.name,
      description: level.intro ?? null,
      elo: bot.rating,
      fen: level.payload.fen ?? START_FEN,
      
      side: level.payload.userColor === 'black' ? 'WHITE' : 'BLACK',
      timeControl: null,
      coverUrl: bot.avatarUrl,
    };
    return bossOfBot(eventBot, 3);
  }, [bot, level.intro, level.payload.fen, level.payload.userColor]);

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
        <p className="text-[15px] text-ink-3">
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
  const levelQuery = useEventLevel(eventId, levelId);
  const eventQuery = useEvent(eventId);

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

  if (level.type === 'BOT' && level.payload.bot) {
    return (
      <EventBotLevel
        eventId={eventId}
        attemptId={attemptId}
        level={level}
        eventTitle={event?.title}
      />
    );
  }

  if (level.type !== 'TASK' || !level.payload.fen) {
    return (
      <div className="flex flex-col items-start gap-3">
        <BackToEvent eventId={eventId} />
        <p role="alert" className="text-sm text-miss-text">
          {STR.events.levelError}
        </p>
      </div>
    );
  }

  return (
    <EventTaskBoard
      key={`${level.id}:${attemptId}`}
      eventId={eventId}
      attemptId={attemptId}
      level={level}
      eventTitle={event?.title}
      onRetry={() => void levelQuery.refetch()}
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
