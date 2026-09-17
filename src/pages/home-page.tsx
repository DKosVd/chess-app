import { Link } from 'wouter';
import type { DailyPlan, DailyPlanBlock } from '@/api/daily-plan';
import { buttonVariants } from '@/components/ui/button';
import { Figure } from '@/components/ui/figure';
import { Meter } from '@/components/ui/meter';
import { Plate } from '@/components/ui/plate';
import { SectionHead } from '@/components/ui/section-head';
import { Ticks } from '@/components/ui/ticks';
import { useAccess } from '@/features/access/use-access';
import { useAuth } from '@/features/auth/use-auth';
import { useOnboardingDone } from '@/features/onboarding/onboarding-status';
import { budgetLabel } from '@/features/plan/budget-label';
import { useDayIndex } from '@/features/plan/use-day-index';
import { WeeklyCard } from '@/features/stats/weekly-card';
import { cn } from '@/lib/cn';
import { longDate } from '@/lib/format-date';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




const TICK_LIMIT = 8;


function DayPlate({ plan }: { plan: DailyPlan | undefined }) {
  const budget = budgetLabel(plan?.timeBudget);

  return (
    <Plate
      title={STR.home.title}
      lead={STR.home.lead}
      cipher={plan ? longDate(plan.date, STR.date.months) : undefined}
      aside={budget ? <span className="figure text-[0.8125rem]">{budget}</span> : undefined}
    />
  );
}


function QueueRow({ block }: { block: DailyPlanBlock }) {
  return (
    <li className="border-b border-rule last:border-b-0">
      <Link
        href={`${ROUTES.trainingRoom}?mode=daily&themeId=${encodeURIComponent(block.themeId)}`}
        className="flex items-baseline gap-4 px-2 py-2 transition-colors hover:bg-paper-2"
      >
        <span className="min-w-0 flex-1 truncate font-plate text-[0.9375rem] font-bold text-ink">
          {block.topic}
        </span>
        {block.coreCount <= TICK_LIMIT ? (
          <Ticks total={block.coreCount} filled={block.done} />
        ) : null}
        
        <span
          aria-hidden="true"
          className="figure w-10 shrink-0 text-right text-[0.8125rem] text-ink-2"
        >
          {block.done}/{block.coreCount}
        </span>
      </Link>
    </li>
  );
}


function QueueSection({
  plan,
}: {
  plan: { data: DailyPlan | undefined; isLoading: boolean; isError: boolean };
}) {
  if (plan.isLoading) {
    return (
      <section>
        <SectionHead title={STR.home.planTitle} />
        <p className="book pt-3 text-[0.9375rem] text-ink-2">{STR.common.loading}</p>
      </section>
    );
  }

  if (!plan.isError && !plan.data) {
    return (
      <section>
        <SectionHead title={STR.home.planTitle} />
        <p role="alert" className="book pt-3 text-[0.9375rem] text-pencil">
          {STR.home.planEmpty}
        </p>
      </section>
    );
  }

  if (plan.isError || !plan.data) {
    return (
      <section>
        <SectionHead title={STR.home.planTitle} />
        <p role="alert" className="book pt-3 text-[0.9375rem] text-pencil">
          {STR.home.errorLoad}
        </p>
      </section>
    );
  }

  return (
    <section>
      <SectionHead title={STR.home.planTitle} note={STR.home.planText} />
      <ol>
        {plan.data.blocks.map((block) => (
          <QueueRow key={block.themeId} block={block} />
        ))}
      </ol>
      <Meter className="mt-3" percent={plan.data.progressPercent} label={STR.home.queueProgress} />
      <p className="book mt-2 text-[0.8125rem] text-ink-2">
        {plan.data.done}/{plan.data.plannedCount} {STR.home.labels.planned}
      </p>
    </section>
  );
}


function QuickTrainSection() {
  return (
    <section>
      <SectionHead title={STR.home.quickTrainTitle} note={STR.home.quickTrainText} />
      <Link
        href={ROUTES.trainingRoom}
        className="flex items-baseline justify-between gap-4 border-b border-rule px-2 py-2 transition-colors hover:bg-paper-2"
      >
        <span className="font-plate text-[0.9375rem] font-bold text-ink">{STR.home.planStart}</span>
        <span aria-hidden="true" className="figure text-ink-3">
          →
        </span>
      </Link>
    </section>
  );
}


function FiguresSection({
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
  if (progress.isLoading) {
    return (
      <section>
        <SectionHead title={STR.home.progressTitle} />
        <p className="book pt-3 text-[0.9375rem] text-ink-2">{STR.common.loading}</p>
      </section>
    );
  }

  if (progress.isError || !progress.data) {
    return (
      <section>
        <SectionHead title={STR.home.progressTitle} />
        <p role="alert" className="book pt-3 text-[0.9375rem] text-pencil">
          {STR.home.errorLoad}
        </p>
      </section>
    );
  }

  return (
    <section>
      <SectionHead title={STR.home.progressTitle} />
      <div className="flex flex-col gap-4 pt-3">
        <Figure
          value={Math.round(progress.data.trainingRating)}
          label={STR.home.labels.trainingRating}
        />
        <Figure value={progress.data.streak} label={STR.home.labels.days} />
        <Figure value={progress.data.positions30} label={STR.home.labels.positions30} />
        <Figure value={progress.data.trainingDays30} label={STR.home.labels.trainingDays30} />
        <Figure value={progress.data.masteredCount} label={STR.home.labels.mastered} />
      </div>
    </section>
  );
}


function ReviewSection({
  progress,
}: {
  progress: { data: { dueReviewCount: number } | undefined; isLoading: boolean };
}) {
  const due = progress.data?.dueReviewCount ?? 0;

  return (
    <section>
      <SectionHead
        title={STR.home.reviewTitle}
        action={
          !progress.isLoading && due > 0 ? (
            <Link
              href={ROUTES.review}
              className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
            >
              {STR.home.reviewCta}
            </Link>
          ) : null
        }
      />
      <div className="pt-3">
        {progress.isLoading ? (
          <p className="book text-[0.9375rem] text-ink-2">{STR.common.loading}</p>
        ) : due === 0 ? (
          <p className="book text-[0.9375rem] text-ink-2">{STR.home.reviewEmpty}</p>
        ) : (
          <>
            <Figure value={due} label={STR.home.labels.due} tone="pencil" />
            <p className="book mt-3 max-w-[64ch] text-[0.875rem] text-ink-2">
              {STR.home.reviewText}
            </p>
          </>
        )}
      </div>
    </section>
  );
}


function OnboardingPin() {
  return (
    <section className="border border-dashed border-rule-strong px-4 py-3">
      <h2 className="font-plate text-[1.0625rem] font-bold text-ink">
        {STR.home.onboardingPinTitle}
      </h2>
      <p className="book mt-1 max-w-[64ch] text-[0.9375rem] text-ink-2">
        {STR.home.onboardingPinText}
      </p>
      <Link
        href={ROUTES.onboardingFree}
        className={cn(buttonVariants({ size: 'sm' }), 'mt-3 inline-flex')}
      >
        {STR.home.onboardingPinCta}
      </Link>
    </section>
  );
}

export function HomePage() {
  const { user } = useAuth();
  const access = useAccess();
  
  const hasPlan = access.canAccess('plan');
  
  
  const onboardingDone = useOnboardingDone(user?.id ?? '');
  const showOnboardingPin = !hasPlan && !onboardingDone;
  const { plan, progress } = useDayIndex(user?.id);

  return (
    <div className="flex flex-col gap-8">
      <DayPlate plan={plan.data} />

      {showOnboardingPin ? <OnboardingPin /> : null}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_15rem]">
        {hasPlan ? <QueueSection plan={plan} /> : <QuickTrainSection />}
        <FiguresSection progress={progress} />
      </div>

      <div className={cn('grid grid-cols-1 gap-8', hasPlan && 'md:grid-cols-2')}>
        {hasPlan ? <ReviewSection progress={progress} /> : null}
        <WeeklyCard userId={user?.id} />
      </div>
    </div>
  );
}
