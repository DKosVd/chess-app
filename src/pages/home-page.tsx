import { Link } from 'wouter';
import type { ReactNode } from 'react';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { DailyPlan } from '@/api/daily-plan';
import { useAuth } from '@/features/auth/use-auth';
import { isOnboardingDone } from '@/features/onboarding/onboarding-status';
import { isGroupKnown } from '@/features/diagnostic/diagnostic-status';
import { useProgress } from '@/features/progress/use-progress';
import { WeeklyCard } from '@/features/stats/weekly-card';
import { useDailyPlan } from '@/features/plan/use-daily-plan';
import { useTier } from '@/features/profile/use-profile';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


function Stat({ value, label }: { value: number | string; label: string }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-md border border-border bg-surface-2/60 px-3 py-2">
      <span className="tabular text-lg font-semibold text-ink">{value}</span>
      <span className="text-xs text-ink-faint">{label}</span>
    </div>
  );
}


function ProgressCard({ userId }: { userId?: string }) {
  const { data, isLoading, isError } = useProgress(userId);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{STR.home.progressTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-ink-muted">{STR.common.loading}</p>
        </CardContent>
      </Card>
    );
  }

  if (isError || !data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{STR.home.progressTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <p role="alert" className="text-sm text-danger">
            {STR.home.errorLoad}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{STR.home.progressTitle}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-end gap-2">
          <span className="tabular text-4xl font-semibold tracking-tight text-ink">
            {Math.round(data.trainingRating)}
          </span>
          <span className="pb-1 text-xs text-ink-faint">{STR.home.labels.trainingRating}</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Stat value={data.streak} label={STR.home.labels.days} />
          <Stat value={data.positions30} label={STR.home.labels.positions30} />
          <Stat value={data.trainingDays30} label={STR.home.labels.trainingDays30} />
          <Stat value={data.masteredCount} label={STR.home.labels.mastered} />
        </div>
      </CardContent>
    </Card>
  );
}


function ReviewCard({ userId }: { userId?: string }) {
  const { data, isLoading } = useProgress(userId);
  const due = data?.dueReviewCount ?? 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{STR.home.reviewTitle}</CardTitle>
        <CardDescription>{STR.home.reviewText}</CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-between gap-4">
        <div className="flex items-baseline gap-2">
          <span className="tabular text-3xl font-semibold text-ink">{isLoading ? '–' : due}</span>
          <span className="text-sm text-ink-muted">{STR.home.labels.due}</span>
        </div>
        {!isLoading && due === 0 ? (
          <span className="text-sm text-ink-faint">{STR.home.reviewEmpty}</span>
        ) : (
          <Link
            href={ROUTES.review}
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
          >
            {STR.home.reviewCta}
          </Link>
        )}
      </CardContent>
    </Card>
  );
}


function QuickTrainCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{STR.home.quickTrainTitle}</CardTitle>
        <CardDescription>{STR.home.quickTrainText}</CardDescription>
      </CardHeader>
      <CardContent>
        <Link
          href={ROUTES.trainingRoom}
          className={cn(buttonVariants({ variant: 'default', size: 'sm' }))}
        >
          {STR.home.planStart}
        </Link>
      </CardContent>
    </Card>
  );
}


function PlanCard({ userId }: { userId?: string }) {
  const { data, isLoading } = useDailyPlan(userId);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{STR.home.planTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-ink-muted">{STR.common.loading}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{STR.home.planTitle}</CardTitle>
        <CardDescription>{STR.home.planText}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {!data ? (
          <p role="alert" className="text-sm text-danger">
            {STR.home.planEmpty}
          </p>
        ) : (
          <PlanBody plan={data} />
        )}
      </CardContent>
    </Card>
  );
}


function PlanBody({ plan }: { plan: DailyPlan }) {
  return (
    <>
      <ul className="flex flex-col gap-2">
        {plan.blocks.map((block) => (
          <li key={block.themeId}>
            <Link
              href={`${ROUTES.trainingRoom}?mode=daily&themeId=${encodeURIComponent(block.themeId)}`}
              aria-label={block.topic}
              className="group flex items-center justify-between gap-3 rounded-md border border-border bg-surface-2/60 px-3 py-2 transition-colors hover:border-border-strong hover:bg-surface-2"
            >
              <span className="truncate text-sm font-medium text-ink">{block.topic}</span>
              <span className="flex shrink-0 items-center gap-3">
                <span className="tabular text-sm text-ink-muted">
                  {block.done}/{block.coreCount}
                </span>
                <span
                  aria-hidden
                  className="text-sm text-ink-faint transition-transform group-hover:translate-x-0.5"
                >
                  →
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-sm text-ink-muted">
        {plan.done}/{plan.plannedCount} {STR.home.labels.planned} · {plan.date}
      </p>
    </>
  );
}


function HomeHeader() {
  return (
    <section className="max-w-2xl">
      <p className="font-mono text-xs tracking-[0.22em] text-ink-faint uppercase">
        {STR.home.kicker}
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{STR.home.title}</h1>
      <p className="mt-3 text-base text-ink-muted">{STR.home.lead}</p>
    </section>
  );
}

function HomeCardFrame({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-6">{children}</div>;
}

export function HomePage() {
  const { user } = useAuth();
  const tier = useTier();
  const isLite = tier !== 'FREE';
  const showOnboardingPin = tier === 'FREE' && !isOnboardingDone(user?.id ?? '');
  
  const showDiagnosticPin =
    Boolean(user) && isOnboardingDone(user?.id ?? '') && !isGroupKnown(user?.id);

  return (
    <HomeCardFrame>
      <HomeHeader />

      {showOnboardingPin && (
        <Card className="border-dashed border-border-strong">
          <CardHeader>
            <CardTitle>{STR.home.onboardingPinTitle}</CardTitle>
            <CardDescription>{STR.home.onboardingPinText}</CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href={ROUTES.onboardingFree}
              className={cn(buttonVariants({ variant: 'default', size: 'sm' }))}
            >
              {STR.home.onboardingPinCta}
            </Link>
          </CardContent>
        </Card>
      )}

      {showDiagnosticPin ? (
        <Card className="border-dashed border-border-strong">
          <CardHeader>
            <CardTitle>{STR.diagnostic.homePinTitle}</CardTitle>
            <CardDescription>{STR.diagnostic.homePinText}</CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href={ROUTES.diagnostic}
              className={cn(buttonVariants({ variant: 'default', size: 'sm' }))}
            >
              {STR.diagnostic.homePinCta}
            </Link>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-6">
          {isLite ? <PlanCard userId={user?.id} /> : <QuickTrainCard />}
          {isLite && <ReviewCard userId={user?.id} />}
          <WeeklyCard userId={user?.id} />
        </div>
        <ProgressCard userId={user?.id} />
      </div>
    </HomeCardFrame>
  );
}
