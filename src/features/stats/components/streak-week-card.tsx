import { Flame } from '@phosphor-icons/react';
import type { DailyRatingChange } from '@/api/progress';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { streakWeek, type StreakDayState } from '@/features/stats/utils/streak-week';
import { cn } from '@/lib/cn';
import { pluralForm } from '@/lib/plural';
import { todayIsoDate } from '@/lib/today-iso';
import { STR } from '@/ui/strings';


const DAY_STATUS: Record<StreakDayState, string> = {
  streak: STR.home.streakWeekDayStreak,
  trained: STR.home.streakWeekDayTrained,
  empty: STR.home.streakWeekDayEmpty,
  future: STR.home.streakWeekDayFuture,
};


const DAY_TONE: Record<StreakDayState, string> = {
  streak: 'border-flame-edge bg-flame-soft text-flame-text',
  trained: 'border-border bg-surface-2 text-ink-2',
  empty: 'border-border bg-surface text-ink-3',
  future: 'border-border/60 bg-transparent text-ink-3',
};


export function StreakWeekCard({
  history,
  streak,
  today = todayIsoDate(),
  onDetails,
  className,
}: {
  history: readonly Pick<DailyRatingChange, 'date'>[];
  streak: number;
  
  today?: string;
  
  onDetails?: () => void;
  className?: string;
}) {
  const days = streakWeek(history, streak, today);
  const hasStreak = streak > 0;

  return (
    <Card className={className}>
      <CardHeader className="gap-1.5">
        <CardTitle as="h2">{STR.home.streakWeekTitle}</CardTitle>
        <CardDescription>
          {hasStreak ? STR.home.streakWeekLead : STR.home.streakWeekNoStreak}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ol className="grid grid-cols-7 gap-1.5" aria-label={STR.home.streakWeekAria}>
          {days.map((day) => {
            const status = DAY_STATUS[day.state];
            const label = `${STR.home.weekdaysShort[day.weekdayIndex]}, ${day.dayOfMonth}: ${status}${
              day.isToday ? `, ${STR.home.streakWeekToday}` : ''
            }`;

            return (
              <li
                key={day.iso}
                aria-label={label}
                aria-current={day.isToday ? 'date' : undefined}
                className={cn(
                  'flex min-w-0 flex-col items-center gap-1 rounded-md border px-0.5 py-2 text-center transition-colors',
                  DAY_TONE[day.state],
                  day.isToday && 'ring-2 ring-accent/35',
                )}
              >
                <span className="text-[11px] leading-none" aria-hidden="true">
                  {STR.home.weekdaysShort[day.weekdayIndex]}
                </span>
                <span className="figure text-sm leading-none font-semibold" aria-hidden="true">
                  {day.dayOfMonth}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'mt-0.5 size-1.5 rounded-full',
                    day.state === 'streak' && 'bg-flame',
                    day.state === 'trained' && 'bg-ink-3',
                    (day.state === 'empty' || day.state === 'future') && 'bg-transparent',
                  )}
                />
              </li>
            );
          })}
        </ol>
        
        {hasStreak ? (
          <p className="mt-3 flex items-center gap-1.5 text-[12px] text-ink-3">
            <Flame aria-hidden="true" weight="fill" className="size-3.5 text-flame" />
            <span className="figure text-sm font-semibold text-ink-2">{streak}</span>
            <span>{pluralForm(streak, STR.home.streakForms)}</span>
          </p>
        ) : null}
        {onDetails ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3 w-full"
            onClick={onDetails}
          >
            {STR.home.streakDetails}
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}
