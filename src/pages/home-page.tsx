import { Check, ChevronRight } from 'lucide-react';
import { Link } from 'wouter';
import type { DailyPlan, DailyPlanBlock } from '@/api/daily-plan';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Figure } from '@/components/ui/figure';
import { Meter } from '@/components/ui/meter';
import { PageHeader } from '@/components/ui/page-header';
import {
  SkeletonButton,
  SkeletonFigure,
  SkeletonMeter,
  SkeletonStatus,
  SkeletonText,
} from '@/components/skeletons';
import { Skeleton } from '@/components/ui/skeleton';
import { useAccess } from '@/features/access/use-access';
import { useAuth } from '@/features/auth/use-auth';
import { APP_ROUTES } from '@/app-routes';
import { themeHref } from '@/features/plan/constants';
import { useOnboardingDone } from '@/features/onboarding/onboarding-status';
import { budgetLabel } from '@/features/plan/budget-label';
import { isPlanComplete } from '@/features/plan/plan-complete';
import { useDayIndex } from '@/features/plan/use-day-index';
import { useQuickAccess, type QuickLink } from '@/features/shell/use-quick-access';
import { WeeklyCard } from '@/features/stats/weekly-card';
import { cn } from '@/lib/cn';
import { longDate } from '@/lib/format-date';
import { todayIsoDate } from '@/lib/today-iso';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




function blockPercent(block: DailyPlanBlock): number {
  if (block.coreCount <= 0) return 0;
  return Math.round((Math.min(block.done, block.coreCount) / block.coreCount) * 100);
}


function BlockRow({ block, complete }: { block: DailyPlanBlock; complete: boolean }) {
  return (
    <li>
      <Link
        href={themeHref(block.themeId)}
        className="group flex items-center gap-3 rounded-md px-2.5 py-2 transition-colors hover:bg-surface-2"
      >
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{block.topic}</span>
        {complete ? (
          <Check aria-hidden="true" className="size-4 shrink-0 text-good-text" />
        ) : (
          <span aria-hidden="true" className="hidden w-24 shrink-0 sm:block">
            <Meter percent={blockPercent(block)} label={block.topic} showValue={false} />
          </span>
        )}
        
        <span aria-hidden="true" className="figure w-10 shrink-0 text-right text-[13px] text-ink-3">
          {block.done}/{block.coreCount}
        </span>
        <ChevronRight
          aria-hidden="true"
          className="size-4 shrink-0 text-ink-3 transition-colors group-hover:text-ink-2"
        />
      </Link>
    </li>
  );
}


function BlockRowSkeleton() {
  return (
    <li className="flex items-center gap-3 px-2.5 py-2">
      <SkeletonText textClass="text-sm font-medium" className="min-w-0 flex-1" />
      <SkeletonMeter showValue={false} className="hidden w-24 shrink-0 sm:flex" />
      <SkeletonText textClass="figure text-[13px]" className="w-10 shrink-0" />
      <Skeleton className="size-4 shrink-0 rounded-sm" />
    </li>
  );
}


function PlanCard({
  plan,
  budget,
}: {
  plan: { data: DailyPlan | undefined; isLoading: boolean; isError: boolean };
  budget: string | undefined;
}) {
  
  
  const blocks = plan.data?.blocks ?? [];
  const firstOpen = blocks.find((block) => block.done < block.coreCount) ?? blocks[0];
  const complete = isPlanComplete(plan.data);

  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <CardTitle>{complete ? STR.home.planDoneTitle : STR.home.planTitle}</CardTitle>
          <CardDescription>{complete ? STR.home.planDoneText : STR.home.planText}</CardDescription>
        </div>
        {complete ? (
          <div className="flex shrink-0 flex-wrap gap-2">
            
            <Link href={ROUTES.review} className={cn(buttonVariants({ size: 'sm' }))}>
              {STR.home.planDoneReview}
            </Link>
            <Link
              href={ROUTES.trainingRoom}
              className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
            >
              {STR.home.planDoneTrain}
            </Link>
          </div>
        ) : firstOpen ? (
          <Link
            href={themeHref(firstOpen.themeId)}
            className={cn(buttonVariants({ size: 'sm' }), 'shrink-0')}
          >
            {STR.home.planOpen}
          </Link>
        ) : null}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {plan.isLoading ? (
          <SkeletonStatus className="flex flex-col gap-4">
            <SkeletonMeter className="px-2.5" />
            <ul className="flex flex-col gap-0.5">
              {Array.from({ length: 2 }, (_, index) => (
                <BlockRowSkeleton key={index} />
              ))}
            </ul>
            <SkeletonText textClass="text-[13px]" className="w-3/5 px-2.5" />
          </SkeletonStatus>
        ) : plan.isError ? (
          <p role="alert" className="text-sm text-miss-text">
            {STR.home.errorLoad}
          </p>
        ) : !plan.data ? (
          <p className="text-sm text-ink-2">{STR.home.planEmpty}</p>
        ) : (
          <>
            
            {complete ? null : (
              <Meter
                percent={plan.data.progressPercent}
                label={STR.home.queueProgress}
                className="px-2.5"
              />
            )}
            <ul className="flex flex-col gap-0.5">
              {plan.data.blocks.map((block) => (
                <BlockRow key={block.themeId} block={block} complete={complete} />
              ))}
            </ul>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 px-2.5 text-[13px] text-ink-3">
              <span className="figure text-ink-2">
                {complete
                  ? `${STR.home.labels.solved} ${plan.data.done} ${STR.home.labels.of} ${plan.data.plannedCount} ${STR.home.labels.planned}`
                  : `${plan.data.done}/${plan.data.plannedCount} ${STR.home.labels.planned}`}
              </span>
              {budget ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{budget}</span>
                </>
              ) : null}
            </p>
          </>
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
        <Link href={ROUTES.trainingRoom} className={cn(buttonVariants({ size: 'sm' }))}>
          {STR.home.planStart}
        </Link>
      </CardContent>
    </Card>
  );
}


function ReviewCard({
  progress,
}: {
  progress: { data: { dueReviewCount: number } | undefined; isLoading: boolean };
}) {
  const due = progress.data?.dueReviewCount ?? 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{STR.home.reviewTitle}</CardTitle>
        <CardDescription>{STR.home.reviewText}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center justify-between gap-4">
        {progress.isLoading ? (
          <SkeletonStatus className="flex flex-wrap items-center justify-between gap-4">
            <SkeletonFigure size="lg" />
            <SkeletonButton />
          </SkeletonStatus>
        ) : due === 0 ? (
          <p className="text-sm text-ink-2">{STR.home.reviewEmpty}</p>
        ) : (
          <>
            <Figure value={due} label={STR.home.labels.due} size="lg" tone="accent" />
            <Link
              href={ROUTES.review}
              className={cn(buttonVariants({ variant: 'secondary', size: 'sm' }))}
            >
              {STR.home.reviewCta}
            </Link>
          </>
        )}
      </CardContent>
    </Card>
  );
}


function ProgressCard({
  progress,
}: {
  progress: {
    data:
      | {
          trainingRating: number;
          streak: number;
          positions30: number;
          trainingDays30: number;
          masteredCount: number;
        }
      | undefined;
    isLoading: boolean;
    isError: boolean;
  };
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{STR.home.progressTitle}</CardTitle>
      </CardHeader>
      <CardContent>
        {progress.isLoading ? (
          <SkeletonStatus>
            <div className="flex flex-col gap-5">
              <SkeletonFigure size="lg" />
              <div className="grid grid-cols-2 gap-x-4 gap-y-5 border-t border-border pt-5">
                <SkeletonFigure />
                <SkeletonFigure />
                <SkeletonFigure />
                <SkeletonFigure />
              </div>
            </div>
          </SkeletonStatus>
        ) : progress.isError || !progress.data ? (
          <p role="alert" className="text-sm text-miss-text">
            {STR.home.errorLoad}
          </p>
        ) : (
          <div className="flex flex-col gap-5">
            <Figure
              value={Math.round(progress.data.trainingRating)}
              label={STR.home.labels.trainingRating}
              size="lg"
            />
            <div className="grid grid-cols-2 gap-x-4 gap-y-5 border-t border-border pt-5">
              <Figure value={progress.data.streak} label={STR.home.labels.days} />
              <Figure value={progress.data.positions30} label={STR.home.labels.positions30} />
              <Figure value={progress.data.trainingDays30} label={STR.home.labels.trainingDays30} />
              <Figure value={progress.data.masteredCount} label={STR.home.labels.mastered} />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}


function QuickAccessCard({ items }: { items: QuickLink[] }) {
  if (items.length === 0) return null;

  return (
    
    
    <Card role="region" aria-label={STR.home.quickTitle}>
      <CardHeader>
        <CardTitle>{STR.home.quickTitle}</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-1 sm:grid-cols-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.id}
              href={item.href}
              
              className="flex min-h-11 items-center gap-2 rounded-md px-2.5 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-2"
            >
              <Icon aria-hidden="true" className="size-4 shrink-0 text-ink-3" />
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-ink-3" />
            </Link>
          );
        })}
      </CardContent>
    </Card>
  );
}


function OnboardingPin() {
  return (
    <Card className="border-dashed border-border-strong">
      <CardHeader>
        <CardTitle>{STR.home.onboardingPinTitle}</CardTitle>
        <CardDescription>{STR.home.onboardingPinText}</CardDescription>
      </CardHeader>
      <CardContent>
        <Link
          href={ROUTES.onboardingFree}
          className={cn(buttonVariants({ variant: 'secondary', size: 'sm' }))}
        >
          {STR.home.onboardingPinCta}
        </Link>
      </CardContent>
    </Card>
  );
}

export function HomePage() {
  const { user } = useAuth();
  const access = useAccess();
  
  const hasPlan = access.canAccess('plan');
  
  
  const onboardingDone = useOnboardingDone(user?.id ?? '');
  const showOnboardingPin = !hasPlan && !onboardingDone;
  const { plan, progress } = useDayIndex(user?.id);
  
  const quickLinks = useQuickAccess(APP_ROUTES);

  
  
  
  
  const date = longDate(plan.data?.date ? plan.data.date : todayIsoDate(), STR.date.months);
  const budget = budgetLabel(plan.data?.timeBudget);
  const meta = [date, budget].filter(Boolean).join(' · ');
  return (
    <div className="flex flex-col gap-6">
      
      <PageHeader title={STR.home.title} description={STR.home.lead} meta={meta || undefined} />

      {showOnboardingPin ? <OnboardingPin /> : null}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-6">
          {hasPlan ? <PlanCard plan={plan} budget={budget} /> : <QuickTrainCard />}
          {hasPlan ? <ReviewCard progress={progress} /> : null}
          
          <QuickAccessCard items={quickLinks} />
          <WeeklyCard userId={user?.id} />
        </div>
        <ProgressCard progress={progress} />
      </div>
    </div>
  );
}
