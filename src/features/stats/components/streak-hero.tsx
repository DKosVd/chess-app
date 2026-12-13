import { CalendarBlank } from '@phosphor-icons/react';
import { Link } from 'wouter';
import type { DailyRatingChange } from '@/api/progress';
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


const DAY_DOT: Record<StreakDayState, string> = {
  streak: 'bg-accent',
  trained: 'bg-accent-text',
  empty: 'bg-[color-mix(in_srgb,var(--streak-ink)_45%,transparent)]',
  future: 'border border-[color-mix(in_srgb,var(--streak-ink)_55%,transparent)] bg-transparent',
};


export function StreakHero({
  streak,
  history,
  today = todayIsoDate(),
  detailsHref,
  withArt = false,
}: {
  streak: number;
  history: readonly Pick<DailyRatingChange, 'date'>[];
  
  today?: string;
  
  detailsHref?: string;
  
  withArt?: boolean;
}) {
  const days = streakWeek(history, streak, today);

  return (
    <section
      data-streak-hero
      className={cn(
        'relative flex flex-col gap-3 overflow-hidden rounded-card p-5 text-[color:var(--streak-ink)]',
        
        
        withArt && 'pl-[26%]',
      )}
      style={{ backgroundImage: 'var(--streak-gradient)' }}
    >
      {withArt ? (
        <img
          src="/home/streak-otter.png"
          alt=""
          width={226}
          height={336}
          className="pointer-events-none absolute bottom-0 left-[1%] h-[80%] w-auto max-w-[26%] object-contain object-bottom select-none"
        />
      ) : null}
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span
            data-streak-count
            className="figure text-3xl leading-none font-bold text-[color:var(--streak-number)]"
          >
            {streak}
          </span>
          <span className="text-[15px] font-semibold">
            {pluralForm(streak, STR.home.streakForms)}
          </span>
        </p>
        {detailsHref ? (
          <Link
            href={detailsHref}
            className="inline-flex shrink-0 items-center gap-1.5 text-[15px] font-semibold underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-[color:var(--streak-ink)] focus-visible:outline-none"
          >
            <CalendarBlank aria-hidden="true" className="size-[18px]" />
            {STR.home.streakDetails}
          </Link>
        ) : null}
      </div>

      <ol className="grid grid-cols-7 gap-1.5" aria-label={STR.home.streakWeekAria}>
        {days.map((day) => (
          <li
            key={day.iso}
            className="flex min-w-0 flex-col items-center gap-1"
            aria-label={`${STR.home.weekdaysShort[day.weekdayIndex]}, ${day.dayOfMonth}: ${DAY_STATUS[day.state]}${day.isToday ? `, ${STR.home.streakWeekToday}` : ''}`}
            aria-current={day.isToday ? 'date' : undefined}
          >
            <span aria-hidden="true" className="text-[13px] font-semibold lowercase">
              {STR.home.weekdaysShort[day.weekdayIndex]}
            </span>
            <span aria-hidden="true" className={cn('size-7 rounded-full', DAY_DOT[day.state])} />
          </li>
        ))}
      </ol>
    </section>
  );
}
