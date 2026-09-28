import { useLocation, useRoute } from 'wouter';
import { Button } from '@/components/ui/button';
import { SkeletonCard, SkeletonRows, SkeletonStatus } from '@/components/skeletons';
import { RouteLoading } from '@/components/route-loading';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { ThemeRunner, ThemeSummary } from '@/features/plan/theme-runner';
import { ThemeTaskList } from '@/features/plan/theme-task-list';
import { useThemeRun } from '@/features/plan/use-theme-run';
import { useThemeTasks } from '@/features/plan/use-theme-tasks';


function ThemeNotice({
  text,
  onRetry,
  onBack,
}: {
  text: string;
  onRetry: () => void;
  onBack: () => void;
}) {
  return (
    <div className="flex max-w-xl flex-col items-start gap-4">
      <p role="alert" className="text-sm text-miss">
        {text}
      </p>
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" type="button" onClick={onRetry}>
          {STR.common.retry}
        </Button>
        <Button size="sm" type="button" onClick={onBack}>
          {STR.daily.backToPlan}
        </Button>
      </div>
    </div>
  );
}


function ThemeBody({ themeId }: { themeId: string }) {
  const theme = useThemeTasks(themeId);
  const run = useThemeRun();
  const [, navigate] = useLocation();

  if (theme.isLoading) {
    return (
      <SkeletonStatus className="flex flex-col gap-6">
        <SkeletonCard lines={2} />
        <SkeletonRows rows={3} />
      </SkeletonStatus>
    );
  }

  
  if (theme.isError || theme.missing) {
    return (
      <ThemeNotice
        text={theme.isError ? STR.daily.errorText : STR.daily.themeNotFound}
        onRetry={theme.refetch}
        onBack={() => navigate(ROUTES.home)}
      />
    );
  }

  if (run.phase === 'running' && run.position) {
    return (
      <ThemeRunner
        topic={theme.topic}
        position={run.position}
        index={run.index}
        total={run.total}
        sending={run.sending}
        error={run.error}
        onAttempt={run.onAttempt}
        onRetry={run.retry}
        onExit={run.toList}
        onAdvance={run.advance}
      />
    );
  }

  if (run.phase === 'summary') {
    return <ThemeSummary summary={run.summary} onBackToList={run.toList} />;
  }

  return (
    <ThemeTaskList
      topic={theme.topic}
      tasks={theme.tasks}
      done={theme.done}
      onStart={() => run.start(theme.unsolved)}
      outcomeOf={run.outcomeOf}
    />
  );
}


export function ThemePage() {
  const [match, params] = useRoute(ROUTES.theme);
  if (!match) return <RouteLoading />;

  
  
  
  
  return (
    <div className="flex flex-col gap-5">
      <ThemeBody key={params?.themeId} themeId={params?.themeId ?? ''} />
    </div>
  );
}
