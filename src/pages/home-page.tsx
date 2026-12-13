import { Link } from 'wouter';
import type { DailyPlan } from '@/api/daily-plan';
import type { Trial } from '@/api/gamification';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingArea } from '@/components/ui/loader';
import { CatalogLinksCard } from '@/features/catalog/components/catalog-links-card';
import { DayQuestsCard } from '@/features/gamification/components/day-quests-card';
import { LevelPentagonCard } from '@/features/stats/components/level-pentagon-card';
import { StreakHero } from '@/features/stats/components/streak-hero';
import { ProBanner } from '@/features/shell/components/pro-banner';
import { TrainingLinksCard } from '@/features/shell/components/training-links-card';
import { DayResultSheet } from '@/features/gamification/components/day-result-sheet';
import { PlanSoftGate } from '@/features/gamification/components/plan-soft-gate';
import { useGamification } from '@/features/gamification/hooks/use-gamification';
import { usePaidAction } from '@/features/access/hooks/use-paid-action';
import { useAccess } from '@/features/access/hooks/use-access';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { useOnboardingDone } from '@/features/onboarding/hooks/onboarding-status';
import { DailyPlanPath } from '@/features/plan/components/daily-plan-path';
import { isPlanComplete } from '@/features/plan/utils/plan-complete';
import { planCounts } from '@/features/plan/utils/plan-counts';
import { useDayIndex } from '@/features/plan/hooks/use-day-index';
import { cn } from '@/lib/cn';
import { todayIsoDate } from '@/lib/today-iso';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




const PLAN_COLUMN = 'mx-auto w-full';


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


function PlanGateLoading() {
  return <LoadingArea className={cn(PLAN_COLUMN, 'min-h-44')} />;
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
      <PlanGateLoading />
    ) : (
      <div className={PLAN_COLUMN}>
        <PlanSoftGate />
      </div>
    );
  }
  return <PlanOpenCard {...props} />;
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
  return (
    <div className="flex flex-col gap-6">
      
      <h1 className="sr-only">{STR.nav.home}</h1>
      
      {showOnboardingPin ? <OnboardingPin /> : null}

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_450px] min-[1280px]:grid-cols-[minmax(340px,1fr)_minmax(0,450px)_minmax(0,450px)]">
        
        <div data-home-day className="flex min-w-0 flex-col">
          
          <PlanCard
            plan={plan}
            trial={trial}
            allowed={planAllowed}
            pending={gamification.isLoading}
          />
        </div>
        
        <div data-home-today className="flex min-w-0 flex-col gap-5 lg:col-start-2 lg:row-start-1">
          <StreakHero
            streak={progress.data?.streak ?? 0}
            history={progress.data?.history ?? []}
            today={today}
            detailsHref={ROUTES.stats}
            withArt
          />
          {gamification.data ? (
            <LevelPentagonCard
              level={gamification.data.profile.level}
              levelXp={gamification.data.profile.levelXp}
              levelXpToNext={gamification.data.profile.levelXpToNext}
            />
          ) : null}
          <DayQuestsCard variant={dayPrimary ? 'primary' : 'secondary'} />
        </div>
        
        <div
          data-home-aside
          className="flex min-w-0 flex-col gap-5 lg:col-start-2 lg:row-start-2 min-[1280px]:col-start-3 min-[1280px]:row-start-1"
        >
          <TrainingLinksCard />
          <ProBanner />
          <CatalogLinksCard />
        </div>
      </div>

      {gamification.data ? (
        <DayResultSheet day={gamification.data.day} streak={gamification.data.profile.streak} />
      ) : null}
    </div>
  );
}
