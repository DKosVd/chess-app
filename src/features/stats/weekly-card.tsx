import { Link } from 'wouter';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useWeeklyReview } from '@/features/stats/use-stats';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { formatDelta } from './stats-utils';


function WeeklyStat({ value, delta, label }: { value: string; delta?: number; label: string }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-md border border-border bg-surface-2/60 px-3 py-2">
      <span
        className={cn(
          'tabular text-lg font-semibold',
          delta === undefined ? 'text-ink' : delta >= 0 ? 'text-success' : 'text-danger',
        )}
      >
        {value}
      </span>
      <span className="text-xs text-ink-faint">{label}</span>
    </div>
  );
}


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

  return (
    <Card>
      <CardHeader>
        <p className="font-mono text-xs tracking-[0.18em] text-ink-faint uppercase">
          {STR.weekly.kicker}
        </p>
        <CardTitle className="mt-1">{STR.weekly.title}</CardTitle>
        <CardDescription>{STR.weekly.lead}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {isLoading ? (
          <p className="text-sm text-ink-muted">{STR.common.loading}</p>
        ) : isError || !data ? (
          <p role="alert" className="text-sm text-danger">
            {STR.weekly.error}
          </p>
        ) : isEmpty ? (
          <p className="text-sm text-ink-muted">{STR.weekly.empty}</p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2">
              <WeeklyStat value={`${data.trainingDays}`} label={STR.weekly.trainingDays} />
              <WeeklyStat value={`${data.positionsAttempted}`} label={STR.weekly.positionsDone} />
              <WeeklyStat value={`${solvedPercent(data)}%`} label={STR.weekly.solvedPercent} />
              <WeeklyStat
                value={formatDelta(data.ratingDelta)}
                delta={data.ratingDelta}
                label={STR.weekly.ratingDelta}
              />
            </div>
            <Link
              href={ROUTES.stats}
              className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'self-start')}
            >
              {STR.weekly.toStats}
            </Link>
          </>
        )}
      </CardContent>
    </Card>
  );
}
