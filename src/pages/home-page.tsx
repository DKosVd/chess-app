import { Check, ChevronRight } from 'lucide-react';
import { Link } from 'wouter';
import { APP_ROUTES } from '@/app-routes';
import type { DailyPlan, DailyPlanBlock } from '@/api/daily-plan';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Figure } from '@/components/ui/figure';
import { Meter } from '@/components/ui/meter';
import { PageHeader } from '@/components/ui/page-header';
import { LoadingArea } from '@/components/ui/loader';
import { PaidPlaceholder } from '@/features/access/paid-placeholder';
import { usePaidAction } from '@/features/access/use-paid-action';
import { useAccess } from '@/features/access/use-access';
import { useAuth } from '@/features/auth/use-auth';
import { useOnboardingDone } from '@/features/onboarding/onboarding-status';
import { budgetLabel } from '@/features/plan/budget-label';
import {
  PLAN_PANEL,
  PLAN_PANEL_ACTION,
  PLAN_PANEL_MUTED,
  PLAN_PANEL_ROW,
  themeHref,
} from '@/features/plan/constants';
import { isPlanComplete } from '@/features/plan/plan-complete';
import { blockCounts, planCounts, planPercent } from '@/features/plan/plan-counts';
import { useDayIndex } from '@/features/plan/use-day-index';
import { useTrainingRoomLinks } from '@/features/shell/use-training-room-links';
import { WeeklyCard } from '@/features/stats/weekly-card';
import { cn } from '@/lib/cn';
import { longDate } from '@/lib/format-date';
import { todayIsoDate } from '@/lib/today-iso';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




function blockPercent(block: DailyPlanBlock): number {
  const { planned, done } = blockCounts(block);
  if (planned <= 0) return 0;
  return Math.round((done / planned) * 100);
}


function BlockRowContent({
  block,
  complete,
  onAccent,
}: {
  block: DailyPlanBlock;
  complete: boolean;
  
  onAccent: boolean;
}) {
  const { planned, done } = blockCounts(block);

  return (
    <>
      <span className={cn('min-w-0 flex-1 truncate text-sm font-medium', !onAccent && 'text-ink')}>
        {block.topic}
      </span>
      {planned > 0 ? (
        <>
          {complete ? (
            <Check aria-hidden="true" className="size-4 shrink-0 text-good-text" />
          ) : (
            <span aria-hidden="true" className="hidden w-24 shrink-0 sm:block">
              <Meter
                percent={blockPercent(block)}
                label={block.topic}
                showValue={false}
                tone={onAccent ? 'on-accent' : 'surface'}
              />
            </span>
          )}
          
          <span
            aria-hidden="true"
            className={cn(
              'figure w-10 shrink-0 text-right text-[13px]',
              onAccent ? PLAN_PANEL_MUTED : 'text-ink-3',
            )}
          >
            {done}/{planned}
          </span>
        </>
      ) : (
        
        <span className={cn('shrink-0 text-[13px]', onAccent ? PLAN_PANEL_MUTED : 'text-ink-3')}>
          {STR.home.planRowEmpty}
        </span>
      )}
    </>
  );
}


function BlockRow({
  block,
  complete,
  onAccent,
}: {
  block: DailyPlanBlock;
  complete: boolean;
  
  onAccent: boolean;
}) {
  const clickable = blockCounts(block).planned > 0;
  const row = cn(
    'flex items-center gap-3 rounded-md px-2.5 py-2 transition-colors',
    onAccent ? PLAN_PANEL_ROW : clickable && 'group hover:bg-surface-2',
  );

  return (
    <li>
      {clickable ? (
        <Link href={themeHref(block.themeId)} className={row}>
          <BlockRowContent block={block} complete={complete} onAccent={onAccent} />
          <ChevronRight
            aria-hidden="true"
            className={cn(
              'size-4 shrink-0 transition-colors',
              onAccent ? 'text-accent-ink-2 group-hover:text-accent-ink' : 'text-ink-3',
            )}
          />
        </Link>
      ) : (
        <div className={row}>
          <BlockRowContent block={block} complete={complete} onAccent={onAccent} />
        </div>
      )}
    </li>
  );
}


function PlanOpenCard({
  plan,
  budget,
}: {
  plan: { data: DailyPlan | undefined; isLoading: boolean; isError: boolean };
  budget: string | undefined;
}) {
  
  
  const blocks = plan.data?.blocks ?? [];
  const firstOpen =
    blocks.find((block) => {
      const { planned, done } = blockCounts(block);
      return planned > 0 && done < planned;
    }) ?? null;
  
  
  const counts = plan.data ? planCounts(plan.data) : { planned: 0, done: 0 };
  const complete = isPlanComplete(plan.data);
  
  
  const onAccent = counts.planned > 0 && !complete;

  return (
    <Card className={onAccent ? PLAN_PANEL : undefined}>
      <CardHeader className="flex-row items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <CardTitle>{complete ? STR.home.planDoneTitle : STR.home.planTitle}</CardTitle>
          <CardDescription className={onAccent ? PLAN_PANEL_MUTED : undefined}>
            {complete ? STR.home.planDoneText : STR.home.planText}
          </CardDescription>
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
            className={cn(
              buttonVariants({ size: 'sm' }),
              'shrink-0 gap-2',
              onAccent && PLAN_PANEL_ACTION,
            )}
          >
            {STR.home.planOpen}
          </Link>
        ) : null}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {plan.isLoading ? (
          <LoadingArea />
        ) : plan.isError ? (
          <p role="alert" className="text-sm text-miss-text">
            {STR.home.errorLoad}
          </p>
        ) : !plan.data || counts.planned === 0 ? (
          
          <p className="text-sm text-ink-2">{STR.home.planEmpty}</p>
        ) : (
          <>
            
            {complete ? null : (
              <Meter
                percent={planPercent({ blocks })}
                label={STR.home.queueProgress}
                tone={onAccent ? 'on-accent' : 'surface'}
                className="px-2.5"
              />
            )}
            <ul className="flex flex-col gap-0.5">
              {plan.data.blocks.map((block) => (
                <BlockRow
                  key={block.themeId}
                  block={block}
                  complete={complete}
                  onAccent={onAccent}
                />
              ))}
            </ul>
            <p
              className={cn(
                'flex flex-wrap items-center gap-x-2 gap-y-1 px-2.5 text-[13px]',
                onAccent ? PLAN_PANEL_MUTED : 'text-ink-3',
              )}
            >
              <span className={cn('figure', onAccent ? 'text-accent-ink' : 'text-ink-2')}>
                {complete
                  ? `${STR.home.labels.solved} ${counts.done} ${STR.home.labels.of} ${counts.planned} ${STR.home.labels.planned}`
                  : `${counts.done}/${counts.planned} ${STR.home.labels.planned}`}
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


function PlanLockedCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{STR.home.planTitle}</CardTitle>
        <CardDescription>{STR.home.planText}</CardDescription>
      </CardHeader>
      <CardContent>
        <PaidPlaceholder size="card" />
      </CardContent>
    </Card>
  );
}


function PlanCard(props: {
  plan: { data: DailyPlan | undefined; isLoading: boolean; isError: boolean };
  budget: string | undefined;
}) {
  const paid = usePaidAction('plan');

  return paid.locked ? <PlanLockedCard /> : <PlanOpenCard {...props} />;
}


function ReviewCard({
  progress,
}: {
  progress: {
    data: { readyCount: number; scheduledCount: number } | undefined;
    isLoading: boolean;
  };
}) {
  
  
  const due = (progress.data?.readyCount ?? 0) + (progress.data?.scheduledCount ?? 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{STR.home.reviewTitle}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center justify-between gap-4">
        {progress.isLoading ? (
          <LoadingArea />
        ) : (
          <>
            <Figure value={due} label={STR.home.labels.due} size="lg" tone="live" />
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


function TrainingRoomCard() {
  const links = useTrainingRoomLinks(APP_ROUTES);
  if (links.length === 0) return null;

  return (
    
    
    <Card role="region" aria-label={STR.nav.trainingRoom}>
      <CardHeader>
        <CardTitle>{STR.nav.trainingRoom}</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-1 sm:grid-cols-3">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.id}
              href={link.href}
              
              className="flex min-h-11 items-center gap-2 rounded-md px-2.5 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-2"
            >
              <Icon aria-hidden="true" className="size-4 shrink-0 text-accent-text" />
              <span className="min-w-0 flex-1 truncate">{link.label}</span>
              <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-ink-3" />
            </Link>
          );
        })}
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
          <LoadingArea />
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
              tone="accent"
            />
            <div className="grid grid-cols-2 gap-x-4 gap-y-5 border-t border-border pt-5">
              <Figure value={progress.data.streak} label={STR.home.labels.days} tone="muted" />
              <Figure
                value={progress.data.positions30}
                label={STR.home.labels.positions30}
                tone="muted"
              />
              <Figure
                value={progress.data.trainingDays30}
                label={STR.home.labels.trainingDays30}
                tone="muted"
              />
              <Figure
                value={progress.data.masteredCount}
                label={STR.home.labels.mastered}
                tone="muted"
              />
            </div>
          </div>
        )}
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
  
  
  const onboardingDone = useOnboardingDone(user?.id ?? '');
  const showOnboardingPin = !access.canAccess('plan') && !onboardingDone;
  const { plan, progress } = useDayIndex(user?.id);

  
  
  
  
  const date = longDate(plan.data?.date ? plan.data.date : todayIsoDate(), STR.date.months);
  const budget = budgetLabel(plan.data?.timeBudget);
  const meta = [date, budget].filter(Boolean).join(' · ');
  return (
    <div className="flex flex-col gap-6">
      
      <PageHeader title={STR.home.title} meta={meta || undefined} />

      {showOnboardingPin ? <OnboardingPin /> : null}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-6">
          
          <PlanCard plan={plan} budget={budget} />
          <ReviewCard progress={progress} />
          
          <TrainingRoomCard />
          <WeeklyCard userId={user?.id} />
        </div>
        <ProgressCard progress={progress} />
      </div>
    </div>
  );
}
