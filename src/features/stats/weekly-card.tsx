import { Link } from 'wouter';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Figure } from '@/components/ui/figure';
import { LoadingArea } from '@/components/ui/loader';
import { useWeeklyReview } from '@/features/stats/use-stats';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { independentPercent, solvedPercent } from './weekly-metrics';


export function WeeklyCard({ userId, toStats = true }: { userId?: string; toStats?: boolean }) {
  const { data, isLoading, isError, refetch } = useWeeklyReview(userId);

  const isEmpty = data !== undefined && data.positionsAttempted === 0 && data.trainingDays === 0;
  const hasFigures = !isLoading && !isError && data !== undefined && !isEmpty;

  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <CardTitle>{STR.weekly.title}</CardTitle>
          <p className="text-[13px] text-ink-2">{STR.weekly.lead}</p>
        </div>
        
        {hasFigures && toStats ? (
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
          <LoadingArea />
        ) : isError || !data ? (
          
          <div className="flex flex-col items-start gap-3">
            <p role="alert" className="text-sm text-miss-text">
              {STR.weekly.error}
            </p>
            <Button variant="outline" size="sm" type="button" onClick={() => void refetch()}>
              {STR.common.retry}
            </Button>
          </div>
        ) : isEmpty ? (
          <p className="text-sm text-ink-2">{STR.weekly.empty}</p>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
            <Figure value={data.trainingDays} label={STR.weekly.trainingDays} />
            <Figure value={data.positionsAttempted} label={STR.weekly.positionsDone} />
            <Figure value={`${solvedPercent(data)}%`} label={STR.weekly.solvedPercent} />
            <Figure value={`${independentPercent(data)}%`} label={STR.weekly.independentPercent} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
