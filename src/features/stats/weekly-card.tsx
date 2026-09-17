import { Link } from 'wouter';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Figure } from '@/components/ui/figure';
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
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <CardTitle>{STR.weekly.title}</CardTitle>
          <p className="text-[13px] text-ink-2">{STR.weekly.lead}</p>
        </div>
        {hasFigures ? (
          <Link
            href={ROUTES.stats}
            className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'shrink-0')}
          >
            {STR.weekly.toStats}
          </Link>
        ) : null}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-sm text-ink-2">{STR.common.loading}</p>
        ) : isError || !data ? (
          <p role="alert" className="text-sm text-miss">
            {STR.weekly.error}
          </p>
        ) : isEmpty ? (
          <p className="text-sm text-ink-2">{STR.weekly.empty}</p>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
            <Figure value={data.trainingDays} label={STR.weekly.trainingDays} />
            <Figure value={data.positionsAttempted} label={STR.weekly.positionsDone} />
            <Figure value={`${solvedPercent(data)}%`} label={STR.weekly.solvedPercent} />
            <Figure
              value={formatDelta(data.ratingDelta)}
              tone={data.ratingDelta >= 0 ? 'good' : 'miss'}
              label={STR.weekly.ratingDelta}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
