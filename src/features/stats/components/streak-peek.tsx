import type { ReactNode } from 'react';
import { CaretDown, Flame } from '@phosphor-icons/react';
import type { DailyRatingChange } from '@/api/progress';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { PebbleCounter } from '@/features/gamification/components/level-ring';
import { StreakDetailsDialog } from '@/features/stats/components/streak-details-dialog';
import { StreakWeekCard } from '@/features/stats/components/streak-week-card';
import { useHoverPeek } from '@/features/stats/hooks/use-hover-peek';
import { useStreakPeek } from '@/features/stats/hooks/use-streak-peek';
import { cn } from '@/lib/cn';
import { fill } from '@/lib/fill';
import { pluralForm } from '@/lib/plural';
import { STR } from '@/ui/strings';

interface StreakPeekProfile {
  pebbles: number;
  level: number;
  streakBest: number;
}


export function StreakPeek({
  history,
  streak,
  today,
  profile,
  rating = null,
  radar = null,
}: {
  history: readonly Pick<DailyRatingChange, 'date' | 'ratedPositions'>[];
  streak: number;
  today?: string;
  profile?: StreakPeekProfile;
  
  rating?: number | null;
  
  radar?: ReactNode;
}) {
  const peek = useStreakPeek();
  const ratingPeek = useHoverPeek();
  const hasStreak = streak > 0;
  const aria = fill(STR.home.streakPeekAria, { streak: String(streak) });
  const ratingAria = fill(STR.home.ratingPeekAria, { rating: String(rating ?? '—') });

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Popover open={peek.open} onOpenChange={peek.onOpenChange}>
          <PopoverTrigger asChild>
            <button
              type="button"
              data-streak-peek
              aria-label={aria}
              onMouseEnter={peek.openNow}
              onMouseLeave={peek.scheduleClose}
              className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg border border-border bg-surface px-3 py-2 text-left transition-colors hover:border-border-strong focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none"
            >
              <span
                className={cn(
                  'grid size-9 shrink-0 place-items-center rounded-full',
                  hasStreak ? 'bg-flame-soft text-flame-text' : 'bg-surface-2 text-ink-3',
                )}
              >
                <Flame
                  aria-hidden="true"
                  weight={hasStreak ? 'fill' : 'regular'}
                  className="size-4"
                />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="figure text-[17px] leading-none font-semibold text-ink">
                  {streak}
                </span>
                <span className="truncate text-[11px] text-ink-3">
                  {pluralForm(streak, STR.home.streakForms)}
                </span>
              </span>
              <CaretDown
                aria-hidden="true"
                className={cn(
                  'ml-auto size-4 shrink-0 text-ink-3 transition-transform motion-reduce:transition-none',
                  peek.open && 'rotate-180',
                )}
              />
            </button>
          </PopoverTrigger>
          {peek.open ? (
            <PopoverContent
              align="start"
              side="bottom"
              sideOffset={8}
              data-streak-popover
              onMouseEnter={peek.cancelClose}
              onMouseLeave={peek.scheduleClose}
              onOpenAutoFocus={(event) => {
                if (peek.shouldPreventAutoFocus()) event.preventDefault();
              }}
              className="w-80 border-0 bg-transparent p-0 shadow-none"
            >
              <StreakWeekCard
                history={history}
                streak={streak}
                today={today}
                onDetails={peek.openDetails}
              />
            </PopoverContent>
          ) : null}
        </Popover>

        {profile ? <PebbleCounter amount={profile.pebbles} /> : null}
        {profile ? (
          <span className="rounded-full border border-border bg-surface-2 px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap text-ink-2">
            {fill(STR.home.streakLevel, { level: String(profile.level) })}
          </span>
        ) : null}
        {rating !== null && radar ? (
          <Popover open={ratingPeek.open} onOpenChange={ratingPeek.onOpenChange}>
            <PopoverTrigger asChild>
              <button
                type="button"
                data-rating-peek
                aria-label={ratingAria}
                onMouseEnter={ratingPeek.openNow}
                onMouseLeave={ratingPeek.scheduleClose}
                className="flex items-center gap-1.5 rounded-full border border-border bg-surface-2 px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap text-ink-2 transition-colors hover:border-border-strong focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none"
              >
                <span className="text-[11px] font-medium text-ink-3">Elo</span>
                <span className="figure text-ink">{rating}</span>
              </button>
            </PopoverTrigger>
            {ratingPeek.open ? (
              <PopoverContent
                align="end"
                side="bottom"
                sideOffset={8}
                data-rating-popover
                onMouseEnter={ratingPeek.cancelClose}
                onMouseLeave={ratingPeek.scheduleClose}
                onOpenAutoFocus={(event) => {
                  if (ratingPeek.shouldPreventAutoFocus()) event.preventDefault();
                }}
                className="w-[28rem] max-w-[calc(100vw-2rem)] border-0 bg-transparent p-0 shadow-none"
              >
                {radar}
              </PopoverContent>
            ) : null}
          </Popover>
        ) : null}
      </div>

      <StreakDetailsDialog
        open={peek.detailsOpen}
        onOpenChange={peek.setDetailsOpen}
        history={history}
        streak={streak}
        streakBest={profile?.streakBest ?? null}
      />
    </>
  );
}
