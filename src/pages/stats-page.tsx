import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Figure } from '@/components/ui/figure';
import { PageHeader } from '@/components/ui/page-header';
import { SkeletonChart, SkeletonFigures, SkeletonStatus } from '@/components/skeletons';
import { useAuth } from '@/features/auth/use-auth';
import { useProgress } from '@/features/progress/use-progress';
import { DrillRatingsCard } from '@/features/stats/drill-ratings-card';
import { LearningQueueCard } from '@/features/stats/learning-queue-card';
import { PuzzleRadarCard } from '@/features/stats/puzzle-radar';
import { RatingChart, ratingPointsFrom } from '@/features/stats/rating-chart';
import { WeeklyCard } from '@/features/stats/weekly-card';
import { STR } from '@/ui/strings';


function StatsHeader() {
  return <PageHeader title={STR.stats.title} description={STR.stats.lead} />;
}


function OverviewCards({ userId }: { userId?: string }) {
  const { data, isLoading, isError } = useProgress(userId);

  if (isLoading) {
    return (
      <SkeletonStatus>
        <SkeletonFigures
          count={5}
          className="grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-5"
        />
      </SkeletonStatus>
    );
  }

  if (isError || !data) {
    return (
      <p role="alert" className="text-sm text-miss-text">
        {STR.stats.errorLoad}
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-5">
      <Figure value={Math.round(data.trainingRating)} label={STR.stats.labels.trainingRating} />
      <Figure value={data.streak} label={STR.stats.labels.streak} />
      <Figure value={data.trainingDays30} label={STR.stats.labels.days30} />
      <Figure value={data.positions30} label={STR.stats.labels.positions30} />
      <Figure value={data.masteredCount} label={STR.stats.labels.mastered} />
    </div>
  );
}


function RatingCard({ userId }: { userId?: string }) {
  const { data, isLoading, isError } = useProgress(userId);
  const history = data?.history ?? [];
  const points = ratingPointsFrom(history);

  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">{STR.stats.ratingTitle}</CardTitle>
        <CardDescription>{STR.stats.ratingHint}</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <SkeletonStatus>
            <SkeletonChart />
          </SkeletonStatus>
        ) : isError || !data ? (
          <p role="alert" className="text-sm text-miss-text">
            {STR.stats.errorLoad}
          </p>
        ) : points.length < 2 ? (
          <p className="text-sm text-ink-2">{STR.stats.ratingEmpty}</p>
        ) : (
          <RatingChart points={points} />
        )}
      </CardContent>
    </Card>
  );
}


function CategoryCurvesCard({ userId }: { userId?: string }) {
  const { data, isLoading, isError } = useProgress(userId);
  const categories = (data?.categories ?? []).filter((c) => c.history.length >= 2);
  const labels = STR.session.categoryLabels as Record<string, string>;

  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">{STR.stats.categoriesTitle}</CardTitle>
        <CardDescription>{STR.stats.categoriesLead}</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <SkeletonStatus className="flex flex-col gap-5">
            <SkeletonChart />
            <SkeletonChart />
          </SkeletonStatus>
        ) : isError ? (
          
          <p role="alert" className="text-sm text-miss-text">
            {STR.stats.errorLoad}
          </p>
        ) : categories.length === 0 ? (
          <p className="text-sm text-ink-2">{STR.stats.categoriesEmpty}</p>
        ) : (
          <div className="flex flex-col gap-5">
            {categories.map((c) => (
              <div key={c.category} className="flex flex-col gap-1.5">
                <p className="text-sm font-medium text-ink">{labels[c.category] ?? c.category}</p>
                <RatingChart points={ratingPointsFrom(c.history)} />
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

      
      <LearningQueueCard userId={userId} />

      <DrillRatingsCard />

      
      <PuzzleRadarCard />

      <CategoryCurvesCard userId={userId} />

      <WeeklyCard userId={userId} toStats={false} />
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
