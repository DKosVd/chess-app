import { Card, CardContent, CardTitle } from '@/components/ui/card';
import { LoadingArea } from '@/components/ui/loader';
import { PageHeader } from '@/components/ui/page-header';
import { DayQuestsCard } from '@/features/gamification/components/day-quests-card';
import { PlanSoftGate } from '@/features/gamification/components/plan-soft-gate';
import { DailyPlanPath } from '@/features/plan/components/daily-plan-path';
import { useTasksPage } from '@/features/plan/hooks/use-tasks-page';
import { StreakHero } from '@/features/stats/components/streak-hero';
import { useStreakHero } from '@/features/stats/hooks/use-streak-hero';
import { fill } from '@/lib/fill';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


function TasksHeader() {
  return <PageHeader title={STR.tasks.title} description={STR.tasks.lead} />;
}


function TasksStreak() {
  const { streak, history, isPending } = useStreakHero();
  if (isPending) return null;
  return <StreakHero streak={streak} history={history} detailsHref={ROUTES.stats} />;
}


function TasksBody() {
  const { plan, allowed, pending, counts, complete } = useTasksPage();

  if (pending) return <LoadingArea size="lg" className="min-h-[40dvh]" />;

  
  if (!allowed) {
    return (
      <div className="flex flex-col gap-5">
        <PlanSoftGate />
        <DayQuestsCard />
      </div>
    );
  }

  if (plan.isLoading) return <LoadingArea size="lg" className="min-h-[40dvh]" />;

  if (plan.isError) {
    return (
      <p
        role="alert"
        className="rounded-md border border-miss-edge bg-miss-soft px-3 py-2 text-sm text-miss-text"
      >
        {STR.home.errorLoad}
      </p>
    );
  }

  const blocks = plan.data?.blocks ?? [];
  const empty = !plan.data || counts.planned === 0;

  return (
    <div data-tasks-page className="flex flex-col gap-5">
      {empty ? (
        <p className="text-sm text-ink-2">{STR.tasks.empty}</p>
      ) : (
        <div className="mx-auto flex w-full max-w-[600px] flex-col">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <CardTitle as="h2" className="text-lg">
              {complete ? STR.home.planDoneTitle : STR.home.planTitle}
            </CardTitle>
            <span className="figure text-[15px] text-ink-2">
              {fill(STR.home.dayTasks, {
                done: String(counts.done),
                planned: String(counts.planned),
              })}
            </span>
          </div>
          <Card>
            <CardContent>
              <DailyPlanPath blocks={blocks} complete={complete} />
            </CardContent>
          </Card>
        </div>
      )}
      <DayQuestsCard />
    </div>
  );
}


export function TasksPage() {
  return (
    <div className="flex flex-col gap-6">
      <TasksHeader />
      <TasksStreak />
      <TasksBody />
    </div>
  );
}
