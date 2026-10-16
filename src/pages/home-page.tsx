import { Check, ChevronRight, Library } from 'lucide-react';
import { Link } from 'wouter';
import { APP_ROUTES } from '@/app-routes';
import type { DailyPlan, DailyPlanBlock } from '@/api/daily-plan';
import type { ProgressSnapshot } from '@/api/progress';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Figure } from '@/components/ui/figure';
import { Meter } from '@/components/ui/meter';
import { PageHeader } from '@/components/ui/page-header';
import { LoadingArea } from '@/components/ui/loader';
import { PaidPlaceholder } from '@/features/access/components/paid-placeholder';
import { UpgradeCta } from '@/features/access/components/upgrade-cta';
import { IdeaOfDayRow } from '@/features/catalog/components/idea-of-day-row';
import { usePaidAction } from '@/features/access/hooks/use-paid-action';
import { useAccess } from '@/features/access/hooks/use-access';
import type { AppNavId } from '@/features/access/constants';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { useOnboardingDone } from '@/features/onboarding/hooks/onboarding-status';
import { budgetLabel } from '@/features/plan/utils/budget-label';
import {
  PLAN_PANEL,
  PLAN_PANEL_ACTION,
  PLAN_PANEL_FILL,
  PLAN_PANEL_MUTED,
  PLAN_PANEL_QUIET,
  PLAN_PANEL_ROW,
  themeHref,
} from '@/features/plan/constants';
import { isPlanComplete } from '@/features/plan/utils/plan-complete';
import { blockCounts, planCounts, planPercent } from '@/features/plan/utils/plan-counts';
import { useDayIndex } from '@/features/plan/hooks/use-day-index';
import { useTrainingRoomLinks } from '@/features/shell/hooks/use-training-room-links';
import { RadarChart } from '@/features/stats/components/radar-chart';
import { WeekFigures } from '@/features/stats/components/week-figures';
import { useCategoryRadar } from '@/features/stats/hooks/use-category-radar';
import { cn } from '@/lib/cn';
import { longDate } from '@/lib/format-date';
import { pluralForm } from '@/lib/plural';
import { todayIsoDate } from '@/lib/today-iso';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




function blockPercent(block: DailyPlanBlock): number {
  const { planned, done } = blockCounts(block);
  if (planned <= 0) return 0;
  return Math.round((done / planned) * 100);
}


function BlockRowContent({ block, complete }: { block: DailyPlanBlock; complete: boolean }) {
  const { planned, done } = blockCounts(block);

  return (
    <>
      <span className="min-w-0 flex-1 truncate text-sm font-medium text-accent-ink">
        {block.topic}
      </span>
      {planned > 0 ? (
        <>
          
          {complete ? (
            <Check aria-hidden="true" className="size-4 shrink-0 text-accent-ink" />
          ) : (
            <span aria-hidden="true" className="hidden w-24 shrink-0 sm:block">
              <Meter
                percent={blockPercent(block)}
                label={block.topic}
                showValue={false}
                tone="on-accent"
              />
            </span>
          )}
          
          <span
            aria-hidden="true"
            className={cn('figure w-10 shrink-0 text-right text-[13px]', PLAN_PANEL_MUTED)}
          >
            {done}/{planned}
          </span>
        </>
      ) : (
        
        <span className={cn('shrink-0 text-[13px]', PLAN_PANEL_MUTED)}>
          {STR.home.planRowEmpty}
        </span>
      )}
    </>
  );
}


function BlockRow({ block, complete }: { block: DailyPlanBlock; complete: boolean }) {
  const clickable = blockCounts(block).planned > 0;
  const row = cn('group flex items-center gap-3 rounded-md px-2.5 py-2 transition-colors', [
    PLAN_PANEL_ROW,
  ]);

  return (
    <li>
      {clickable ? (
        <Link href={themeHref(block.themeId)} className={row}>
          <BlockRowContent block={block} complete={complete} />
          <ChevronRight
            aria-hidden="true"
            className="size-4 shrink-0 text-accent-ink-2 transition-colors group-hover:text-accent-ink"
          />
        </Link>
      ) : (
        <div className={row}>
          <BlockRowContent block={block} complete={complete} />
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
  
  
  
  const themes = blocks.filter((block) => blockCounts(block).planned > 0).length;
  const scope = [
    `${counts.planned} ${pluralForm(counts.planned, STR.home.planForms)}`,
    themes > 0 ? `${themes} ${pluralForm(themes, STR.home.themeForms)}` : null,
  ]
    .filter(Boolean)
    .join(' · ');
  const left = counts.planned - counts.done;

  return (
    <Card className={cn(PLAN_PANEL, PLAN_PANEL_FILL)}>
      
      <CardHeader className="flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <CardTitle>{complete ? STR.home.planDoneTitle : STR.home.planTitle}</CardTitle>
          <CardDescription className={PLAN_PANEL_MUTED}>
            {complete ? STR.home.planDoneText : counts.planned > 0 ? scope : STR.home.planText}
          </CardDescription>
        </div>
        {complete ? (
          <div className="flex shrink-0 flex-wrap gap-2">
            
            <Link
              href={ROUTES.review}
              className={cn(buttonVariants({ size: 'sm' }), PLAN_PANEL_ACTION)}
            >
              {STR.home.planDoneReview}
            </Link>
            <Link
              href={ROUTES.trainingRoom}
              className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), PLAN_PANEL_QUIET)}
            >
              {STR.home.planDoneTrain}
            </Link>
          </div>
        ) : firstOpen ? (
          <Link
            href={themeHref(firstOpen.themeId)}
            className={cn(buttonVariants({ size: 'sm' }), 'shrink-0 gap-2', PLAN_PANEL_ACTION)}
          >
            {STR.home.planOpen}
          </Link>
        ) : null}
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4">
        {plan.isLoading ? (
          
          <LoadingArea tone="on-accent" />
        ) : plan.isError ? (
          
          <p
            role="alert"
            className="rounded-md border border-accent-ink/30 bg-accent-ink/10 px-3 py-2 text-sm text-accent-ink"
          >
            {STR.home.errorLoad}
          </p>
        ) : !plan.data || counts.planned === 0 ? (
          
          <p className={cn('text-sm', PLAN_PANEL_MUTED)}>{STR.home.planEmpty}</p>
        ) : (
          <>
            
            {complete ? null : (
              <Meter
                percent={planPercent({ blocks })}
                label={STR.home.queueProgress}
                tone="on-accent"
                className="px-2.5"
              />
            )}
            <ul className="flex flex-col gap-0.5">
              {blocks.map((block) => (
                <BlockRow key={block.themeId} block={block} complete={complete} />
              ))}
            </ul>
            
            <p
              className={cn(
                'mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 px-2.5 text-[13px]',
                PLAN_PANEL_MUTED,
              )}
            >
              <span className={cn('figure', 'text-accent-ink')}>
                {complete
                  ? `${STR.home.labels.solved} ${counts.done} ${STR.home.labels.of} ${counts.planned} ${STR.home.labels.planned}`
                  : `${STR.home.planLeft} ${left} ${pluralForm(left, STR.home.planForms)}`}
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
    <Card className={PLAN_PANEL_FILL}>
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


const TRAINING_HINTS: Partial<Record<AppNavId, string>> = STR.home.trainingHints;


function TrainingRoomStrip() {
  const links = useTrainingRoomLinks(APP_ROUTES);
  if (links.length === 0) return null;

  return (
    <section aria-label={STR.home.moreTraining} className="flex flex-col gap-3">
      <h2 className="text-[22px] leading-tight font-semibold tracking-[-0.02em] text-ink">
        {STR.home.moreTraining}
      </h2>
      
      <div className="grid grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] gap-3">
        {links.map((link) => {
          const Icon = link.icon;
          
          
          const hint = TRAINING_HINTS[link.id];
          return (
            <Link
              key={link.id}
              href={link.href}
              
              className="group flex min-h-20 items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3.5 shadow-[var(--shadow-1)] transition-colors hover:border-accent-edge hover:bg-surface-2"
            >
              
              <span
                aria-hidden="true"
                className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent-text"
              >
                <Icon className="size-5" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex min-w-0 items-center gap-1.5 text-[15px] leading-tight font-semibold tracking-[-0.01em] text-ink">
                  {link.label}
                  <ChevronRight
                    aria-hidden="true"
                    className="size-4 shrink-0 text-accent-text transition-transform group-hover:translate-x-0.5"
                  />
                </span>
                
                {hint ? <span className="text-[13px] text-ink-3">{hint}</span> : null}
              </span>
            </Link>
          );
        })}
      </div>

      
      <h3 className="mt-3 text-[17px] leading-tight font-semibold tracking-[-0.01em] text-ink">
        {STR.home.catalogHead}
      </h3>
      <Link
        href={ROUTES.catalog}
        className="group flex min-h-24 items-center gap-4 rounded-lg border border-border bg-surface px-4 shadow-[var(--shadow-1)] transition-colors hover:border-accent-edge hover:bg-surface-2"
      >
        <span
          aria-hidden="true"
          className="grid size-11 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent-text"
        >
          <Library className="size-6" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[17px] leading-tight font-semibold tracking-[-0.01em] text-ink">
            {STR.nav.catalog}
          </span>
          <span className="text-[13px] text-ink-3">{STR.home.catalogText}</span>
        </span>
        <ChevronRight
          aria-hidden="true"
          className="size-5 shrink-0 text-accent-text transition-transform group-hover:translate-x-0.5"
        />
      </Link>
    </section>
  );
}


function CategoryRadar() {
  const geometry = useCategoryRadar();

  if (!geometry) {
    return <p className="text-sm text-ink-2">{STR.home.radarEmpty}</p>;
  }

  return (
    
    <div className="flex flex-col gap-4">
      
      <p className="text-sm text-ink-2">{STR.home.radarLead}</p>
      
      <RadarChart geometry={geometry} ariaLabel={STR.home.radarAria} labels />
    </div>
  );
}


function CategoryRadarCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{STR.home.radarTitle}</CardTitle>
      </CardHeader>
      <CardContent>
        <CategoryRadar />
      </CardContent>
    </Card>
  );
}


function ProgressCard({
  progress,
  userId,
}: {
  progress: {
    data: ProgressSnapshot | undefined;
    isLoading: boolean;
    isError: boolean;
    refetch: () => void;
  };
  userId?: string;
}) {
  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-4">
        <CardTitle>{STR.home.progressTitle}</CardTitle>
        <Link
          href={ROUTES.stats}
          className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'shrink-0')}
        >
          {STR.weekly.toStats}
        </Link>
      </CardHeader>
      <CardContent className="flex flex-col gap-7">
        {progress.isLoading ? (
          <LoadingArea />
        ) : progress.isError || !progress.data ? (
          
          <div className="flex flex-col items-start gap-3">
            <p role="alert" className="text-sm text-miss-text">
              {STR.home.errorLoad}
            </p>
            <Button variant="outline" size="sm" type="button" onClick={progress.refetch}>
              {STR.common.retry}
            </Button>
          </div>
        ) : (
          <>
            
            <Figure
              value={progress.data.streak}
              label={STR.home.labels.days}
              size="lg"
              tone={progress.data.streak > 0 ? 'live' : 'muted'}
            />
            <div className="border-t border-border pt-6">
              <WeekFigures userId={userId} labels={STR.home.weekLabels} />
            </div>
          </>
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
  return (
    <div className="flex flex-col gap-6">
      
      <PageHeader title={STR.home.title} meta={date} />

      {showOnboardingPin ? <OnboardingPin /> : null}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-6">
          
          <div
            data-home-day=""
            className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]"
          >
            <div data-home-day-main="" className="flex min-w-0 flex-col gap-6">
              
              <PlanCard plan={plan} budget={budget} />
              
              <IdeaOfDayRow />
            </div>
            <CategoryRadarCard />
          </div>
          
          <TrainingRoomStrip />
        </div>
        
        <div className="flex min-w-0 flex-col gap-6">
          <UpgradeCta layout="card" />
          <ProgressCard progress={progress} userId={user?.id} />
        </div>
      </div>
    </div>
  );
}
