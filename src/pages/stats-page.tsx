import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RouteLoading } from '@/components/route-loading';
import { useAuth } from '@/features/auth/use-auth';
import { useProgress } from '@/features/progress/use-progress';
import { DrillRatingsCard } from '@/features/stats/drill-ratings-card';
import { RatingChart, ratingPointsFrom } from '@/features/stats/rating-chart';
import { WeeklyCard } from '@/features/stats/weekly-card';
import { STR } from '@/ui/strings';


function StatsHeader() {
  return (
    <div className="max-w-2xl">
      <p className="font-mono text-xs tracking-[0.22em] text-ink-faint uppercase">
        {STR.stats.kicker}
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{STR.stats.title}</h1>
      <p className="mt-2 text-sm text-ink-muted">{STR.stats.lead}</p>
    </div>
  );
}


function Metric({ value, label }: { value: number | string; label: string }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-md border border-border bg-surface-2/60 px-3 py-2">
      <span className="tabular text-lg font-semibold text-ink">{value}</span>
      <span className="text-xs text-ink-faint">{label}</span>
    </div>
  );
}


function OverviewCards({ userId }: { userId?: string }) {
  const { data, isLoading, isError } = useProgress(userId);

  if (isLoading) return <RouteLoading />;

  if (isError || !data) {
    return (
      <p role="alert" className="text-sm text-danger">
        {STR.stats.errorLoad}
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
      <Metric value={Math.round(data.trainingRating)} label={STR.stats.labels.trainingRating} />
      <Metric value={data.streak} label={STR.stats.labels.streak} />
      <Metric value={data.trainingDays30} label={STR.stats.labels.days30} />
      <Metric value={data.positions30} label={STR.stats.labels.positions30} />
      <Metric value={data.masteredCount} label={STR.stats.labels.mastered} />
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
        <CardTitle>{STR.stats.ratingTitle}</CardTitle>
        <CardDescription>{STR.stats.ratingHint}</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-sm text-ink-muted">{STR.common.loading}</p>
        ) : isError || !data ? (
          <p role="alert" className="text-sm text-danger">
            {STR.stats.errorLoad}
          </p>
        ) : points.length < 2 ? (
          <p className="text-sm text-ink-muted">{STR.stats.ratingEmpty}</p>
        ) : (
          <RatingChart points={points} />
        )}
      </CardContent>
    </Card>
  );
}


function CategoryCurvesCard({ userId }: { userId?: string }) {
  const { data, isLoading } = useProgress(userId);
  const categories = (data?.categories ?? []).filter((c) => c.history.length >= 2);
  const labels = STR.session.categoryLabels as Record<string, string>;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{STR.stats.categoriesTitle}</CardTitle>
        <CardDescription>{STR.stats.categoriesLead}</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-sm text-ink-muted">{STR.common.loading}</p>
        ) : categories.length === 0 ? (
          <p className="text-sm text-ink-muted">{STR.stats.categoriesEmpty}</p>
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
        <h2 className="text-lg font-semibold tracking-tight text-ink">{STR.stats.overviewTitle}</h2>
        <OverviewCards userId={userId} />
      </section>

      <RatingCard userId={userId} />

      <DrillRatingsCard />

      <CategoryCurvesCard userId={userId} />

      <WeeklyCard userId={userId} />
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
