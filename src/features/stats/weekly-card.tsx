import { Link } from 'wouter';
import { buttonVariants } from '@/components/ui/button';
import { Figure } from '@/components/ui/figure';
import { SectionHead } from '@/components/ui/section-head';
import { useWeeklyReview } from '@/features/stats/use-stats';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { formatDelta } from './stats-utils';


function solvedPercent(w: {
  positionsAttempted: number;
  independent: number;
  withError: number;
  withHelp: number;
}): number {
  if (w.positionsAttempted <= 0) return 0;
  const solved = w.independent + w.withError + w.withHelp;
  return Math.round((Math.min(solved, w.positionsAttempted) / w.positionsAttempted) * 100);
}


export function WeeklyCard({ userId }: { userId?: string }) {
  const { data, isLoading, isError } = useWeeklyReview(userId);

  const isEmpty = data !== undefined && data.positionsAttempted === 0 && data.trainingDays === 0;
  const hasFigures = !isLoading && !isError && data !== undefined && !isEmpty;

  return (
    <section>
      <SectionHead
        title={STR.weekly.title}
        note={STR.weekly.lead}
        action={
          hasFigures ? (
            <Link
              href={ROUTES.stats}
              className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
            >
              {STR.weekly.toStats}
            </Link>
          ) : null
        }
      />
      <div className="pt-3">
        {isLoading ? (
          <p className="book text-[0.9375rem] text-ink-2">{STR.common.loading}</p>
        ) : isError || !data ? (
          <p role="alert" className="book text-[0.9375rem] text-pencil">
            {STR.weekly.error}
          </p>
        ) : isEmpty ? (
          <p className="book text-[0.9375rem] text-ink-2">{STR.weekly.empty}</p>
        ) : (
          <div className="grid grid-cols-2 gap-x-6 gap-y-4">
            <Figure value={data.trainingDays} label={STR.weekly.trainingDays} />
            <Figure value={data.positionsAttempted} label={STR.weekly.positionsDone} />
            <Figure value={`${solvedPercent(data)}%`} label={STR.weekly.solvedPercent} />
            <Figure
              value={formatDelta(data.ratingDelta)}
              tone={data.ratingDelta >= 0 ? 'stamp' : 'pencil'}
              label={STR.weekly.ratingDelta}
            />
          </div>
        )}
      </div>
    </section>
  );
}
