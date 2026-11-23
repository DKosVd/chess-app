import { Books, CaretRight, TrendUp } from '@phosphor-icons/react';
import { Link } from 'wouter';
import { APP_ROUTES } from '@/app-routes';
import type { DailyPlan } from '@/api/daily-plan';
import type { Trial } from '@/api/gamification';
import { buttonVariants } from '@/components/ui/button';
import {
  Card,
  CARD_HOVER,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Meter } from '@/components/ui/meter';
import { PageHeader } from '@/components/ui/page-header';
import { LoadingArea } from '@/components/ui/loader';
import { IdeaOfDayRow } from '@/features/catalog/components/idea-of-day-row';
import { DayQuestsCard } from '@/features/gamification/components/day-quests-card';
import { DayResultSheet } from '@/features/gamification/components/day-result-sheet';
import { PlanSoftGate } from '@/features/gamification/components/plan-soft-gate';
import { TrialChip } from '@/features/gamification/components/trial-chip';
import { useGamification } from '@/features/gamification/hooks/use-gamification';
import { usePaidAction } from '@/features/access/hooks/use-paid-action';
import { useAccess } from '@/features/access/hooks/use-access';
import type { AppNavId } from '@/features/access/constants';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { useOnboardingDone } from '@/features/onboarding/hooks/onboarding-status';
import { PLAN_CARD_FILL, planTaskHref } from '@/features/plan/constants';
import { DailyPlanPath } from '@/features/plan/components/daily-plan-path';
import { isPlanComplete } from '@/features/plan/utils/plan-complete';
import { planCounts, planPercent } from '@/features/plan/utils/plan-counts';
import { planPathNodes } from '@/features/plan/utils/plan-path';
import { weakSpotText } from '@/features/plan/utils/weak-spot';
import { useDayIndex } from '@/features/plan/hooks/use-day-index';
import { useTrainingRoomLinks } from '@/features/shell/hooks/use-training-room-links';
import { RadarChart } from '@/features/stats/components/radar-chart';
import { StreakWeekCard } from '@/features/stats/components/streak-week-card';
import { useCategoryRadar } from '@/features/stats/hooks/use-category-radar';
import { cn } from '@/lib/cn';
import { homeHeading } from '@/lib/home-heading';
import { longDate } from '@/lib/format-date';
import { todayIsoDate } from '@/lib/today-iso';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




function PlanOpenCard({
  plan,
  trial,
}: {
  plan: { data: DailyPlan | undefined; isLoading: boolean; isError: boolean };
  trial?: Trial;
}) {
  
  
  const blocks = plan.data?.blocks ?? [];
  const firstOpen = planPathNodes(blocks).find((node) => !node.done) ?? null;
  
  
  const counts = plan.data ? planCounts(plan.data) : { planned: 0, done: 0 };
  const complete = isPlanComplete(plan.data);
  
  
  
  const weakSpot = plan.data?.weakSpotDay ? weakSpotText(plan.data.weakSpotCategories) : null;
  
  
  const showCompleteFill =
    complete && !plan.isLoading && !plan.isError && Boolean(plan.data) && counts.planned > 0;

  return (
    <Card className={cn(PLAN_CARD_FILL, 'relative overflow-hidden')}>
      {showCompleteFill ? (
        <div
          aria-hidden="true"
          data-plan-progress-fill
          data-complete="true"
          className="plan-progress-fill pointer-events-none absolute inset-0 z-0 overflow-hidden"
        >
          <div className="absolute inset-0 bg-good/12" />
        </div>
      ) : null}
      
      <CardHeader className="relative z-10 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <CardTitle>{complete ? STR.home.planDoneTitle : STR.home.planTitle}</CardTitle>
          {weakSpot ? (
            <p className="text-[13px] text-ink-2">
              {STR.home.planWeakSpotLabel}: <span className="text-ink">{weakSpot}</span>
            </p>
          ) : null}
          {trial?.active ? <TrialChip trial={trial} /> : null}
        </div>
        {complete ? (
          <div className="flex shrink-0 flex-wrap gap-2">
            
            <Link href={ROUTES.review} className={buttonVariants({ size: 'sm' })}>
              {STR.home.planDoneReview}
            </Link>
            <Link
              href={ROUTES.trainingRoom}
              className={buttonVariants({ variant: 'ghost', size: 'sm' })}
            >
              {STR.home.planDoneTrain}
            </Link>
          </div>
        ) : firstOpen ? (
          <Link
            href={planTaskHref(firstOpen.position.id)}
            className={cn(buttonVariants({ size: 'sm' }), 'shrink-0 gap-2')}
          >
            {counts.done === 0 ? STR.home.planStart : STR.home.planContinue}
          </Link>
        ) : null}
      </CardHeader>
      <CardContent className="relative z-10 flex flex-1 flex-col gap-4">
        {plan.isLoading ? (
          <LoadingArea />
        ) : plan.isError ? (
          
          <p
            role="alert"
            className="rounded-md border border-miss-edge bg-miss-soft px-3 py-2 text-sm text-miss-text"
          >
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
                className="px-2.5"
              />
            )}
            {complete ? (
              <DailyPlanPath blocks={blocks} complete={complete} />
            ) : (
              
              <div data-plan-map-bleed className="-mx-5 -mb-5">
                <DailyPlanPath blocks={blocks} complete={complete} />
              </div>
            )}
            
            {complete ? (
              <p className="mt-auto px-2.5 text-[13px] text-ink-2">
                <span className="figure text-ink">
                  {`${STR.home.labels.solved} ${counts.done} ${STR.home.labels.of} ${counts.planned} ${STR.home.labels.planned}`}
                </span>
              </p>
            ) : null}
          </>
        )}
      </CardContent>
    </Card>
  );
}

function PlanGateSkeleton() {
  return (
    <Card aria-busy="true">
      <CardContent className="flex min-h-44 flex-col gap-3 p-5">
        <span className="h-5 w-40 animate-pulse rounded bg-surface-2 motion-reduce:animate-none" />
        <span className="h-4 w-full animate-pulse rounded bg-surface-2 motion-reduce:animate-none" />
        <span className="h-4 w-2/3 animate-pulse rounded bg-surface-2 motion-reduce:animate-none" />
      </CardContent>
    </Card>
  );
}


function PlanCard(props: {
  plan: { data: DailyPlan | undefined; isLoading: boolean; isError: boolean };
  trial?: Trial;
  allowed: boolean;
  pending: boolean;
}) {
  const paid = usePaidAction('plan');

  if (paid.locked && !props.allowed) {
    
    
    return props.pending ? <PlanGateSkeleton /> : <PlanSoftGate />;
  }
  return <PlanOpenCard {...props} />;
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
              
              className={`group flex min-h-20 items-center gap-3 rounded-lg bg-surface px-4 py-3.5 shadow-[var(--shadow-1)] ${CARD_HOVER}`}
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
                  <CaretRight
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
        className={`group flex min-h-24 items-center gap-4 rounded-lg bg-surface px-4 shadow-[var(--shadow-1)] ${CARD_HOVER}`}
      >
        <span
          aria-hidden="true"
          className="grid size-11 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent-text"
        >
          <Books className="size-6" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[17px] leading-tight font-semibold tracking-[-0.01em] text-ink">
            {STR.nav.catalog}
          </span>
          <span className="text-[13px] text-ink-3">{STR.home.catalogText}</span>
        </span>
        <CaretRight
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
      <CardContent className="flex flex-col gap-4">
        <CategoryRadar />
        
        <Link
          href={ROUTES.stats}
          className={cn(
            buttonVariants({ variant: 'soft', size: 'default' }),
            'w-full justify-center gap-2 border-transparent',
          )}
        >
          <TrendUp aria-hidden="true" className="size-4" />
          {STR.home.statsCta}
        </Link>
      </CardContent>
    </Card>
  );
}


function OnboardingPin() {
  return (
    <Card>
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
  const gamification = useGamification();
  const trial = gamification.data?.trial;
  const trialActive = trial?.active ?? false;
  
  
  const planAllowed = access.canAccess('plan') || trialActive;
  const { plan, progress } = useDayIndex(user?.id, planAllowed);
  const dayPrimary = !access.canAccess('plan') && !trialActive && gamification.isSuccess;

  
  
  
  
  const today = plan.data?.date ? plan.data.date : todayIsoDate();
  const date = longDate(today, STR.date.months);
  return (
    <div className="flex flex-col gap-6">
      
      
      <PageHeader
        title={homeHeading(user?.displayName)}
        meta={date}
        metaClassName="text-[17px] font-semibold text-ink"
      />

      {showOnboardingPin ? <OnboardingPin /> : null}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_26rem]">
        
        <div className="flex min-w-0 flex-col gap-6">
          
          <PlanCard
            plan={plan}
            trial={trial}
            allowed={planAllowed}
            pending={gamification.isLoading}
          />
          <DayQuestsCard variant={dayPrimary ? 'primary' : 'secondary'} />
          
          <TrainingRoomStrip />
        </div>
        
        <div data-home-aside className="flex min-w-0 flex-col gap-6 lg:col-start-2 lg:row-start-1">
          <StreakWeekCard
            history={progress.data?.history ?? []}
            streak={progress.data?.streak ?? 0}
            today={today}
          />
          <IdeaOfDayRow />
          <CategoryRadarCard />
        </div>
      </div>

      {gamification.data ? (
        <DayResultSheet day={gamification.data.day} streak={gamification.data.profile.streak} />
      ) : null}
    </div>
  );
}
