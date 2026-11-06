import { ArrowLeft, CalendarBlank, Clock, Trophy } from '@phosphor-icons/react';
import { Link, useRoute } from 'wouter';
import type { EventDetail } from '@/api/events';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Meter } from '@/components/ui/meter';
import { PageHeader } from '@/components/ui/page-header';
import { AreaLoader } from '@/components/ui/loader';
import { PaidPlaceholder } from '@/features/access/components/paid-placeholder';
import { EventMap } from '@/features/events/components/event-map';
import { RewardCard } from '@/features/events/components/reward-card';
import {
  dailyLabel,
  eventCtaLabel,
  eventDateRange,
  eventLevelHref,
  eventPercent,
  eventStartDate,
  eventStatusLabel,
  eventsHref,
} from '@/features/events/constants';
import { useEvent } from '@/features/events/hooks/use-events';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


function BackToEvents() {
  return (
    <Link
      href={eventsHref()}
      className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'self-start')}
    >
      <ArrowLeft aria-hidden="true" />
      {STR.events.backToEvents}
    </Link>
  );
}


function EventHero({ event }: { event: EventDetail }) {
  const background = event.backgroundUrl ?? event.assets?.backgroundUrl;
  return (
    <div className="relative flex min-h-40 flex-col justify-end overflow-hidden rounded-lg border border-border bg-surface-3 p-5">
      {background ? (
        <img src={background} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : null}
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent"
      />
      <div className="relative flex flex-col gap-1.5 text-white">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant={event.status === 'ACTIVE' ? 'accent' : 'info'} size="sm">
            {eventStatusLabel(event.status)}
          </Badge>
          {event.access.tier !== 'FREE' ? (
            <Badge variant="premium" size="sm">
              {event.access.tier}
            </Badge>
          ) : null}
        </div>
        <p className="max-w-[60ch] text-sm text-white/80">{event.description}</p>
      </div>
    </div>
  );
}


function EventProgressPanel({ event }: { event: EventDetail }) {
  if (event.status === 'UPCOMING') {
    return (
      <Card>
        <CardContent className="flex flex-wrap items-center gap-x-3 gap-y-2 py-4 text-sm text-ink-2">
          <CalendarBlank aria-hidden="true" className="size-4" />
          <span>
            {STR.events.startsAt} {eventStartDate(event.startsAt)}
          </span>
          <span className="text-ink-3">
            {event.durationDays} {STR.events.levels}
          </span>
        </CardContent>
      </Card>
    );
  }

  if (!event.progress) {
    return null;
  }

  return (
    <Card>
      <CardContent className="flex flex-col gap-3 py-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
          <span className="text-ink-2">
            {STR.events.progress} {event.progress.levelsCompleted} {STR.events.of}{' '}
            {event.progress.levelsTotal}
          </span>
          {event.status === 'ACTIVE' ? (
            <span className="figure text-[13px] text-ink-3">
              {dailyLabel(event.progress.daily.completedToday, event.progress.daily.limit)}
            </span>
          ) : null}
        </div>
        <Meter
          percent={eventPercent(event.progress.percent)}
          label={`${event.title}: ${STR.events.progress}`}
          showValue={false}
        />
        {event.status === 'ACTIVE' && event.progress.daily.remaining === 0 ? (
          <p className="flex items-center gap-1.5 text-[13px] text-hint-text">
            <Clock aria-hidden="true" className="size-4 shrink-0" />
            {STR.events.continueTomorrow}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}


function EventMapCard({ event }: { event: EventDetail }) {
  if (event.locked) {
    return <PaidPlaceholder titleAs="h2" />;
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle>{STR.events.mapTitle}</CardTitle>
        <p className="text-[13px] text-ink-3">{STR.events.mapHint}</p>
      </CardHeader>
      <CardContent>
        <EventMap eventId={event.id} levels={event.levels} active={event.status === 'ACTIVE'} />
      </CardContent>
    </Card>
  );
}


function EventRewards({ event }: { event: EventDetail }) {
  return (
    <section aria-labelledby="event-rewards" className="flex flex-col gap-3">
      <h2 id="event-rewards" className="flex items-center gap-2 text-[15px] font-semibold text-ink">
        <Trophy aria-hidden="true" className="size-4 text-gold-text" />
        {STR.events.rewardsTitle}
      </h2>
      <div className="grid gap-3 md:grid-cols-2">
        {event.rewards.map((reward) => (
          <RewardCard key={reward.id} reward={reward} />
        ))}
      </div>
    </section>
  );
}


function EventBody({ eventId }: { eventId: string }) {
  const query = useEvent(eventId);

  if (query.isLoading) return <AreaLoader />;

  if (query.isError || !query.data) {
    return (
      <div className="flex flex-col items-start gap-3">
        <BackToEvents />
        <p role="alert" className="text-sm text-miss-text">
          {STR.events.notFound}
        </p>
        <Button variant="outline" size="sm" onClick={() => void query.refetch()}>
          {STR.common.retry}
        </Button>
      </div>
    );
  }

  const event = query.data;

  return (
    <div className="flex flex-col gap-5">
      <BackToEvents />
      <PageHeader
        title={event.title}
        description={event.subtitle ?? undefined}
        meta={eventDateRange(event.startsAt, event.endsAt)}
        badge={
          <Badge variant={event.status === 'ACTIVE' ? 'accent' : 'info'} size="sm">
            {eventStatusLabel(event.status)}
          </Badge>
        }
        actions={
          event.status === 'ACTIVE' && !event.locked ? (
            <Link
              href={
                event.progress?.currentLevelId
                  ? eventLevelHref(event.id, event.progress.currentLevelId)
                  : eventsHref()
              }
              className={cn(buttonVariants({ size: 'sm' }), 'font-medium')}
            >
              {eventCtaLabel(event)}
            </Link>
          ) : null
        }
      />
      <EventHero event={event} />
      <EventProgressPanel event={event} />
      <EventMapCard event={event} />
      <EventRewards event={event} />
    </div>
  );
}


export function EventPage() {
  const [, params] = useRoute(ROUTES.event);
  const eventId = params?.eventId;

  if (!eventId) return <AreaLoader />;

  return <EventBody eventId={eventId} />;
}
