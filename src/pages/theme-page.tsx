import { useEffect, useMemo, useRef } from 'react';
import { useLocation, useRoute, useSearch } from 'wouter';
import { Button } from '@/components/ui/button';
import { LoadingArea } from '@/components/ui/loader';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { PaidPlaceholder } from '@/features/access/components/paid-placeholder';
import { useAccess } from '@/features/access/hooks/use-access';
import { ThemeRunner, ThemeSummary } from '@/features/plan/components/theme-runner';
import { ThemeSummaryDialog } from '@/features/plan/components/theme-summary-dialog';
import { ThemeTaskList } from '@/features/plan/components/theme-task-list';
import { THEME_TASK_QUERY_PARAM } from '@/features/plan/constants';
import { useThemeRun } from '@/features/plan/hooks/use-theme-run';
import { useThemeTasks } from '@/features/plan/hooks/use-theme-tasks';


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
      <p role="alert" className="text-sm text-miss-text">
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


function ThemeFlow({ themeId }: { themeId: string }) {
  const theme = useThemeTasks(themeId);
  const run = useThemeRun();
  const [, navigate] = useLocation();
  const search = useSearch();
  const requestedTaskId = useMemo(
    () => new URLSearchParams(search).get(THEME_TASK_QUERY_PARAM),
    [search],
  );
  const initialTaskRef = useRef<string | null>(null);

  
  
  
  useEffect(() => {
    if (!requestedTaskId || initialTaskRef.current === requestedTaskId) return;
    if (theme.isLoading || theme.missing || run.phase !== 'idle') return;
    initialTaskRef.current = requestedTaskId;
    run.start(theme.unsolved, requestedTaskId);
  }, [requestedTaskId, theme.isLoading, theme.missing, theme.unsolved, run.phase, run.start]);

  if (theme.isLoading) {
    
    
    return <LoadingArea size="lg" className="min-h-[50dvh]" />;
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
        change={run.change}
        onAttempt={run.onAttempt}
        onRevealSolved={run.onRevealSolved}
        onRetry={run.retry}
        onExit={run.toList}
        onAdvance={run.advance}
      />
    );
  }

  if (run.phase === 'summary') {
    
    
    return (
      <>
        <ThemeSummary summary={run.summary} onBackToList={run.toList} />
        <ThemeSummaryDialog summary={run.summary} onBackToList={run.toList} />
      </>
    );
  }

  return (
    <ThemeTaskList
      topic={theme.topic}
      tasks={theme.tasks}
      done={theme.done}
      onStart={() => run.start(theme.unsolved)}
      
      onSelect={(positionId) => run.start(theme.unsolved, positionId)}
      outcomeOf={run.outcomeOf}
    />
  );
}


function ThemeLockedBody() {
  return <PaidPlaceholder titleAs="h1" />;
}


function ThemeBody({ themeId }: { themeId: string }) {
  const access = useAccess();

  
  if (access.status !== 'ready') return <LoadingArea size="lg" className="min-h-[50dvh]" />;
  if (!access.canAccess('plan')) return <ThemeLockedBody />;

  return <ThemeFlow key={themeId} themeId={themeId} />;
}


export function ThemePage() {
  const [match, params] = useRoute(ROUTES.theme);
  if (!match) return null;

  
  
  
  
  return (
    <div className="flex flex-col gap-5">
      <ThemeBody key={params?.themeId} themeId={params?.themeId ?? ''} />
    </div>
  );
}
