import { ArrowRight, CalendarBlank, Lock, Trophy } from '@phosphor-icons/react';
import { Link } from 'wouter';
import type { EventSummary } from '@/api/events';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Meter } from '@/components/ui/meter';
import {
  dailyLabel,
  eventCtaLabel,
  eventDateRange,
  eventHref,
  eventPercent,
  eventStartDate,
} from '@/features/events/constants';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


function statusVariant(status: EventSummary['status']) {
  if (status === 'ACTIVE') return 'accent' as const;
  if (status === 'UPCOMING') return 'info' as const;
  return 'quiet' as const;
}


export function EventCard({ event, compact = false }: { event: EventSummary; compact?: boolean }) {
  const percent = eventPercent(event.progressPercent);
  const isHistory = event.status === 'FINISHED' || event.status === 'CANCELLED';
  const isUpcoming = event.status === 'UPCOMING';

  return (
    <Link
      href={eventHref(event.id)}
      aria-label={`${event.title}: ${eventCtaLabel(event)}`}
      className="group block h-full rounded-lg"
    >
      <Card
        className={cn(
          'flex h-full flex-col overflow-hidden transition-colors',
          'group-hover:border-border-strong group-focus-visible:border-accent-edge group-focus-visible:ring-2 group-focus-visible:ring-accent-edge',
          compact && 'sm:flex-row',
        )}
      >
        <div
          aria-hidden="true"
          className={cn(
            'relative shrink-0 bg-surface-3 bg-cover bg-center',
            compact ? 'h-28 sm:h-auto sm:w-40' : 'h-36',
          )}
          style={
            event.backgroundUrl ? { backgroundImage: `url(${event.backgroundUrl})` } : undefined
          }
        >
          <span className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/25 to-transparent" />
          <span className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            <Badge variant={statusVariant(event.status)} size="sm">
              {isUpcoming
                ? STR.events.upcomingTitle
                : isHistory
                  ? STR.events.historyTitle
                  : STR.events.activeTitle}
            </Badge>
            {event.access.tier !== 'FREE' ? (
              <Badge variant="premium" size="sm">
                {event.access.tier}
              </Badge>
            ) : null}
          </span>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-3 p-4">
          <div className="flex flex-col gap-1">
            <h3 className="text-[17px] leading-tight font-semibold tracking-[-0.01em] text-ink">
              {event.title}
            </h3>
            <p className="line-clamp-2 text-[13px] text-ink-2">{event.subtitle}</p>
          </div>

          <p className="flex items-center gap-1.5 text-[13px] text-ink-3">
            <CalendarBlank aria-hidden="true" className="size-4 shrink-0" />
            {isUpcoming
              ? `${STR.events.startsAt} ${eventStartDate(event.startsAt)}`
              : eventDateRange(event.startsAt, event.endsAt)}
          </p>

          {event.locked ? (
            <div className="mt-auto flex flex-wrap items-center gap-2 rounded-md bg-surface-2 px-3 py-2 text-[13px] text-ink-2">
              <Lock aria-hidden="true" className="size-4 shrink-0 text-ink-3" />
              <span className="min-w-0 flex-1">
                {STR.events.lockedCard} {event.access.tier}
              </span>
              <span className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'shrink-0')}>
                {STR.access.plansCta}
              </span>
            </div>
          ) : isHistory ? (
            <div className="mt-auto flex flex-col gap-2">
              <p className="text-[13px] text-ink-2">
                {event.myResult
                  ? `${STR.events.progress} ${event.myResult.levelsCompleted} / ${event.myResult.levelsTotal}`
                  : STR.events.emptyHistory}
              </p>
              <span className="text-[13px] text-ink-3">
                {event.myResult?.rewardCount
                  ? `${STR.events.rewardsTitle}: ${event.myResult.rewardCount}`
                  : null}
              </span>
            </div>
          ) : isUpcoming ? (
            <div className="mt-auto flex items-center gap-2 text-[13px] text-ink-2">
              <Trophy aria-hidden="true" className="size-4 shrink-0 text-ink-3" />
              <span className="min-w-0 truncate">
                {event.rewardPreview?.title ?? STR.events.emptyUpcoming}
              </span>
            </div>
          ) : (
            <div className="mt-auto flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-2 text-[13px] text-ink-2">
                <span>
                  {STR.events.progress} {event.levelsCompleted ?? 0} / {event.levelsTotal}
                </span>
                {event.daily ? (
                  <span className="figure text-ink-3">
                    {dailyLabel(event.daily.completedToday, event.daily.limit)}
                  </span>
                ) : null}
              </div>
              <Meter
                percent={percent}
                label={`${event.title}: ${STR.events.progress}`}
                showValue={false}
              />
              {event.rewardPreview ? (
                <span className="flex items-center gap-1.5 text-[13px] text-ink-3">
                  <Trophy aria-hidden="true" className="size-4 shrink-0" />
                  {event.rewardPreview.title}
                </span>
              ) : null}
            </div>
          )}

          <span className="flex items-center gap-1 text-sm font-medium text-accent-text">
            {eventCtaLabel(event)}
            <ArrowRight aria-hidden="true" className="size-4" />
          </span>
        </div>
      </Card>
    </Link>
  );
}
