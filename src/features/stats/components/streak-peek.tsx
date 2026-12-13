import type { ReactNode } from 'react';
import { Flame } from '@phosphor-icons/react';
import type { DailyRatingChange } from '@/api/progress';
import { Card, CardContent } from '@/components/ui/card';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { LevelRing, PebbleCounter, XpBar } from '@/features/gamification/components/level-ring';
import { PEEK_CHIP } from '@/features/stats/constants';
import { StreakDetailsDialog } from '@/features/stats/components/streak-details-dialog';
import { StreakWeekCard } from '@/features/stats/components/streak-week-card';
import { useHoverPeek } from '@/features/stats/hooks/use-hover-peek';
import { useStreakPeek } from '@/features/stats/hooks/use-streak-peek';
import { cn } from '@/lib/cn';
import { fill } from '@/lib/fill';
import { STR } from '@/ui/strings';

interface StreakPeekProfile {
  pebbles: number;
  level: number;
  levelXp: number;
  levelXpToNext: number | null;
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
  
  const ratingValue = rating === null ? null : Math.round(rating);
  const ratingAria = fill(STR.home.ratingPeekAria, { rating: String(ratingValue ?? '—') });

  return (
    <>
      <Card data-level-card>
        <CardContent className="flex flex-col gap-4 p-4">
          
          {profile ? (
            <div className="flex items-center gap-4">
              <LevelRing
                level={profile.level}
                current={profile.levelXp}
                target={profile.levelXpToNext ?? profile.levelXp}
                max={profile.levelXpToNext === null}
                className="size-20"
              />
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-ink">
                    {fill(STR.home.streakLevel, { level: String(profile.level) })}
                  </span>
                  <PebbleCounter amount={profile.pebbles} />
                </div>
                <XpBar
                  current={profile.levelXp}
                  target={profile.levelXpToNext ?? profile.levelXp}
                  level={profile.level}
                  max={profile.levelXpToNext === null}
                />
              </div>
            </div>
          ) : null}

          <div className="flex items-stretch gap-2">
            <Popover open={peek.open} onOpenChange={peek.onOpenChange}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  data-streak-peek
                  aria-label={aria}
                  onMouseEnter={peek.openNow}
                  onMouseLeave={peek.scheduleClose}
                  className={cn(
                    PEEK_CHIP,
                    'w-full hover:border-border-strong focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none',
                  )}
                >
                  <Flame
                    aria-hidden="true"
                    weight={hasStreak ? 'fill' : 'regular'}
                    className={cn('size-5 shrink-0', hasStreak ? 'text-flame-text' : 'text-ink-3')}
                  />
                  <span className="figure text-[15px] leading-none font-semibold text-ink">
                    {streak}
                  </span>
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

            {ratingValue !== null && radar ? (
              <Popover open={ratingPeek.open} onOpenChange={ratingPeek.onOpenChange}>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    data-rating-peek
                    aria-label={ratingAria}
                    onMouseEnter={ratingPeek.openNow}
                    onMouseLeave={ratingPeek.scheduleClose}
                    className={cn(
                      PEEK_CHIP,
                      'w-full hover:border-border-strong focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none',
                    )}
                  >
                    <span className="text-[13px] font-medium text-ink-3">Elo</span>
                    <span className="figure text-[15px] text-ink">{ratingValue}</span>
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
        </CardContent>
      </Card>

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
