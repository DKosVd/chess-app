import { Books, CaretRight, Flame, TrendUp } from '@phosphor-icons/react';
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
import { LoadingArea } from '@/components/ui/loader';
import { IdeaOfDayRow } from '@/features/catalog/components/idea-of-day-row';
import { DayQuestsCard } from '@/features/gamification/components/day-quests-card';
import { StreakPeek } from '@/features/stats/components/streak-peek';
import { DayResultSheet } from '@/features/gamification/components/day-result-sheet';
import { PlanSoftGate } from '@/features/gamification/components/plan-soft-gate';
import { useGamification } from '@/features/gamification/hooks/use-gamification';
import { usePaidAction } from '@/features/access/hooks/use-paid-action';
import { useAccess } from '@/features/access/hooks/use-access';
import type { AppNavId } from '@/features/access/constants';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { useOnboardingDone } from '@/features/onboarding/hooks/onboarding-status';
import { DailyPlanPath } from '@/features/plan/components/daily-plan-path';
import { isPlanComplete } from '@/features/plan/utils/plan-complete';
import { planCounts } from '@/features/plan/utils/plan-counts';
import { useDayIndex } from '@/features/plan/hooks/use-day-index';
import { useStickyTop } from '@/features/shell/hooks/use-sticky-top';
import { useTrainingRoomLinks } from '@/features/shell/hooks/use-training-room-links';
import { RadarChart } from '@/features/stats/components/radar-chart';
import { useCategoryRadar } from '@/features/stats/hooks/use-category-radar';
import { cn } from '@/lib/cn';
import { fill } from '@/lib/fill';
import { pluralForm } from '@/lib/plural';
import { todayIsoDate } from '@/lib/today-iso';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




const PLAN_COLUMN = 'mx-auto w-full max-w-[600px] lg:translate-x-3';


function PlanOpenCard({
  plan,
}: {
  plan: { data: DailyPlan | undefined; isLoading: boolean; isError: boolean };
  trial?: Trial;
}) {
  
  const blocks = plan.data?.blocks ?? [];
  
  
  const counts = plan.data ? planCounts(plan.data) : { planned: 0, done: 0 };
  const complete = isPlanComplete(plan.data);

  return (
    <div data-plan-day className={cn('relative', PLAN_COLUMN)}>
      <CardContent className="relative flex flex-col gap-4">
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
            {complete ? (
              <DailyPlanPath blocks={blocks} complete={complete} />
            ) : (
              
              <div data-plan-map-bleed>
                <DailyPlanPath blocks={blocks} complete={complete} />
              </div>
            )}
          </>
        )}
      </CardContent>
    </div>
  );
}

function PlanGateSkeleton() {
  return (
    <Card aria-busy="true" className={PLAN_COLUMN}>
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
    
    
    return props.pending ? (
      <PlanGateSkeleton />
    ) : (
      <div className={PLAN_COLUMN}>
        <PlanSoftGate />
      </div>
    );
  }
  return <PlanOpenCard {...props} />;
}


const TRAINING_HINTS: Partial<Record<AppNavId, string>> = STR.home.trainingHints;


function TrainingRoomStrip() {
  const links = useTrainingRoomLinks(APP_ROUTES);
  if (links.length === 0) return null;

  return (
    <section className="flex flex-col gap-3">
      
      <div className="grid grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] gap-3">
        {links.map((link) => {
          const Icon = link.icon;
          
          
          const hint = TRAINING_HINTS[link.id];
          return (
            <Link
              key={link.id}
              href={link.href}
              
              className={`group flex min-h-16 items-center gap-3 rounded-lg bg-surface px-3 py-2.5 shadow-[var(--shadow-1)] ${CARD_HOVER}`}
            >
              
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent-text"
              >
                <Icon className="size-4" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex min-w-0 items-center gap-1.5 text-[17px] leading-tight font-semibold tracking-[-0.01em] text-ink">
                  {link.label}
                  <CaretRight
                    aria-hidden="true"
                    className="size-4 shrink-0 text-accent-text transition-transform group-hover:translate-x-0.5"
                  />
                </span>
                
                {hint ? <span className="text-[15px] text-ink-3">{hint}</span> : null}
              </span>
            </Link>
          );
        })}
      </div>
      <Link
        href={ROUTES.catalog}
        className={`group flex min-h-16 items-center gap-3 rounded-lg bg-surface px-3 py-2.5 shadow-[var(--shadow-1)] ${CARD_HOVER}`}
      >
        <span
          aria-hidden="true"
          className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent-text"
        >
          <Books className="size-4" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[17px] leading-tight font-semibold tracking-[-0.01em] text-ink">
            {STR.nav.catalog}
          </span>
          <span className="text-[15px] text-ink-3">{STR.home.catalogText}</span>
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


function DaySummaryRow({
  streak,
  done,
  planned,
}: {
  streak: number;
  done: number;
  planned: number;
}) {
  return (
    <div
      data-home-day-summary
      className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm lg:hidden"
    >
      <span className="inline-flex items-center gap-1.5">
        <Flame aria-hidden="true" className="size-4 text-flame" />
        
        <span className="figure font-semibold text-flame-text">{streak}</span>
        <span className="text-ink-2">{pluralForm(streak, STR.home.streakForms)}</span>
      </span>
      {planned > 0 ? (
        <span className="text-ink-2">
          {fill(STR.home.dayTasks, { done: String(done), planned: String(planned) })}
        </span>
      ) : null}
    </div>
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
  
  
  const counts = plan.data ? planCounts(plan.data) : { planned: 0, done: 0 };

  
  
  
  
  const today = plan.data?.date ? plan.data.date : todayIsoDate();
  const asideSticky = useStickyTop<HTMLDivElement>();
  return (
    <div className="flex flex-col gap-6">
      
      <h1 className="sr-only">
        {STR.nav.home} — {STR.home.title}
      </h1>
      
      <DaySummaryRow
        streak={progress.data?.streak ?? 0}
        done={counts.done}
        planned={counts.planned}
      />
      
      {showOnboardingPin ? <OnboardingPin /> : null}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_26rem]">
        
        <div data-home-day className="flex min-w-0 flex-col">
          
          <CardTitle className={cn(PLAN_COLUMN, 'mb-3 text-lg')}>
            {isPlanComplete(plan.data) ? STR.home.planDoneTitle : STR.home.planTitle}
          </CardTitle>
          <PlanCard
            plan={plan}
            trial={trial}
            allowed={planAllowed}
            pending={gamification.isLoading}
          />
        </div>
        
        <div data-home-aside className="min-w-0 lg:col-start-2 lg:row-start-1 lg:self-stretch">
          <div
            ref={asideSticky.ref}
            data-home-aside-sticky
            style={{ top: asideSticky.top }}
            className="flex min-w-0 flex-col gap-6 lg:sticky"
          >
            <StreakPeek
              history={progress.data?.history ?? []}
              streak={progress.data?.streak ?? 0}
              today={today}
              profile={gamification.data?.profile}
              rating={progress.data?.trainingRating ?? null}
              radar={<CategoryRadarCard />}
            />
            <IdeaOfDayRow />
            <DayQuestsCard variant={dayPrimary ? 'primary' : 'secondary'} />
            <TrainingRoomStrip />
          </div>
        </div>
      </div>

      {gamification.data ? (
        <DayResultSheet day={gamification.data.day} streak={gamification.data.profile.streak} />
      ) : null}
    </div>
  );
}
