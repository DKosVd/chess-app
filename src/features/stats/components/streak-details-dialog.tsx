import type { DailyRatingChange } from '@/api/progress';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { streakFacts, streakMonths, type StreakMonth } from '@/features/stats/utils/streak-facts';
import { cn } from '@/lib/cn';
import { fill } from '@/lib/fill';
import { pluralForm } from '@/lib/plural';
import { STR } from '@/ui/strings';

function Fact({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-border bg-surface-2 px-3 py-2.5">
      <span className="figure truncate text-[22px] font-semibold text-ink">{value}</span>
      <span className="text-[12px] leading-tight text-ink-2">{label}</span>
    </div>
  );
}


function MonthCalendar({ month }: { month: StreakMonth }) {
  const label = `${STR.date.monthsNom[month.month - 1]} ${month.year}`;
  const aria = fill(STR.home.streakMonthAria, {
    month: label,
    days: String(month.trainedDays),
  });

  return (
    <section aria-label={aria} className="rounded-lg border border-border bg-surface-2/40 p-3">
      <div className="flex items-baseline justify-between gap-2">
        <h4 className="text-[13px] font-semibold text-ink">{label}</h4>
        <span className="text-[11px] text-ink-3">
          {month.trainedDays} {pluralForm(month.trainedDays, STR.home.streakTrainingDayForms)}
        </span>
      </div>
      <ol aria-hidden="true" className="mt-2 grid grid-cols-7 gap-1">
        {STR.home.weekdaysShort.map((weekday) => (
          <li key={weekday} className="text-center text-[11px] text-ink-3">
            {weekday}
          </li>
        ))}
        {Array.from({ length: month.leading }, (_, index) => (
          <li key={`empty-${index}`} />
        ))}
        {month.days.map((day) => (
          <li
            key={day.iso}
            className={cn(
              'figure grid size-6 place-items-center rounded-[4px] text-[11px]',
              day.trained
                ? 'bg-flame-soft font-semibold text-flame-text'
                : 'bg-surface-3/60 text-ink-3',
            )}
          >
            {day.day}
          </li>
        ))}
      </ol>
    </section>
  );
}


export function StreakDetailsDialog({
  open,
  onOpenChange,
  history,
  streak,
  streakBest,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  history: readonly Pick<DailyRatingChange, 'date' | 'ratedPositions'>[];
  streak: number;
  streakBest: number | null;
}) {
  const facts = streakFacts(history);
  const months = streakMonths(history);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent layer="viewport" className="max-w-2xl">
        <div data-streak-details>
          <DialogTitle className="text-[17px] font-semibold text-ink">
            {STR.home.streakDetailsTitle}
          </DialogTitle>
          <p className="mt-1 text-[13px] text-ink-2">{STR.home.streakDetailsLead}</p>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <Fact value={streak} label={STR.home.streakCurrent} />
            <Fact value={streakBest ?? '—'} label={STR.home.streakBest} />
            <Fact value={facts.trainingDays} label={STR.home.streakTotalDays} />
            <Fact value={facts.positions} label={STR.home.streakPositions} />
          </div>

          {months.length === 0 ? (
            <p className="mt-4 text-sm text-ink-2">{STR.home.streakEmpty}</p>
          ) : (
            <>
              <h3 className="mt-5 text-[13px] font-semibold text-ink">
                {STR.home.streakMonthsTitle}
              </h3>
              <div className="mt-2 grid max-h-[52dvh] grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
                {months.map((month) => (
                  <MonthCalendar key={month.key} month={month} />
                ))}
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
