import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Figure } from '@/components/ui/figure';
import { PageHeader } from '@/components/ui/page-header';
import { LoadingArea } from '@/components/ui/loader';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { useProgress } from '@/features/progress/hooks/use-progress';
import { progressCategoryName } from '@/features/progress/utils/category-label';
import { DrillRatingsCard } from '@/features/stats/components/drill-ratings-card';
import { PuzzleRadarCard } from '@/features/stats/components/puzzle-radar';
import { RatingChart, ratingPointsFrom } from '@/features/stats/components/rating-chart';
import { StatsError } from '@/features/stats/components/stats-error';
import { WeekFigures } from '@/features/stats/components/week-figures';
import { STR } from '@/ui/strings';


function StatsHeader() {
  return <PageHeader title={STR.stats.title} />;
}


function OverviewCards({ userId }: { userId?: string }) {
  const { data, isLoading, isError, refetch } = useProgress(userId);

  if (isLoading) {
    return <LoadingArea />;
  }

  if (isError || !data) {
    return <StatsError onRetry={refetch} />;
  }

  return (
    <div className="grid grid-cols-2 items-baseline gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-5">
      
      <Figure
        value={Math.round(data.trainingRating)}
        label={STR.stats.labels.trainingRating}
        size="lg"
        tone="accent"
      />
      <Figure value={data.streak} label={STR.stats.labels.streak} tone="muted" />
      <Figure value={data.trainingDays30} label={STR.stats.labels.days30} tone="muted" />
      <Figure value={data.positions30} label={STR.stats.labels.positions30} tone="muted" />
      <Figure value={data.masteredCount} label={STR.stats.labels.mastered} tone="muted" />
    </div>
  );
}


function RatingCard({ userId }: { userId?: string }) {
  const { data, isLoading, isError, refetch } = useProgress(userId);
  const history = data?.history ?? [];
  
  
  
  const points = useMemo(() => ratingPointsFrom(history), [history]);

  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">{STR.stats.ratingTitle}</CardTitle>
        <CardDescription>{STR.stats.ratingHint}</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <LoadingArea />
        ) : isError || !data ? (
          <StatsError onRetry={refetch} />
        ) : points.length < 2 ? (
          <p className="text-sm text-ink-2">{STR.stats.ratingEmpty}</p>
        ) : (
          <RatingChart points={points} />
        )}
      </CardContent>
    </Card>
  );
}


function WeekCard({ userId }: { userId?: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">{STR.stats.weekTitle}</CardTitle>
      </CardHeader>
      <CardContent>
        <WeekFigures userId={userId} labels={STR.stats.weekLabels} />
      </CardContent>
    </Card>
  );
}


function CategoryCurvesCard({ userId }: { userId?: string }) {
  const { data, isLoading, isError, refetch } = useProgress(userId);
  const categories = (data?.categories ?? []).filter((c) => c.history.length >= 2);
  
  
  const curves = useMemo(
    () => categories.map((c) => ({ category: c.category, points: ratingPointsFrom(c.history) })),
    [categories],
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">{STR.stats.categoriesTitle}</CardTitle>
        <CardDescription>{STR.stats.categoriesLead}</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <LoadingArea />
        ) : isError ? (
          
          <StatsError onRetry={refetch} />
        ) : categories.length === 0 ? (
          <p className="text-sm text-ink-2">{STR.stats.categoriesEmpty}</p>
        ) : (
          <div className="flex flex-col gap-5">
            {curves.map((c) => (
              <div key={c.category} className="flex flex-col gap-1.5">
                <p className="text-sm font-medium text-ink">{progressCategoryName(c.category)}</p>
                
                <RatingChart points={c.points} hint={false} />
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}


function StatsBody() {
  const { user } = useAuth();
  const userId = user?.id;

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <section className="flex flex-col gap-2">
        <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
          {STR.stats.overviewTitle}
        </h2>
        <OverviewCards userId={userId} />
      </section>

      <RatingCard userId={userId} />

      
      <WeekCard userId={userId} />

      <DrillRatingsCard />

      
      <PuzzleRadarCard />

      <CategoryCurvesCard userId={userId} />
    </div>
  );
}


export function StatsPage() {
  return (
    <div className="flex flex-col gap-6 py-4 sm:py-6">
      <StatsHeader />
      <StatsBody />
    </div>
  );
}
