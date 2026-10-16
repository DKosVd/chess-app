import { ChevronRight } from 'lucide-react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { AnalyzeButton } from '@/features/analysis/components/open-in-analysis';
import { fenToBoardSvg } from '@/lib/fen-svg';
import { cn } from '@/lib/cn';
import { svgDataUrl } from '@/lib/svg';
import type { ThemeTask } from '@/features/plan/hooks/use-theme-tasks';
import type { ThemeTaskOutcome } from '@/features/plan/hooks/use-theme-run';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { VERDICT_TONE_CLASS } from '@/ui/tone';




const TASK_PREVIEW_PX = 240;


function TaskPreview({ fen }: { fen: string }) {
  const src = svgDataUrl(fenToBoardSvg(fen, TASK_PREVIEW_PX));
  if (!src) return null;
  return (
    <img
      src={src}
      alt=""
      aria-hidden
      width={TASK_PREVIEW_PX}
      height={TASK_PREVIEW_PX}
      loading="lazy"
      className="block h-auto w-full bg-surface-2"
    />
  );
}


function TaskStatus({ closed, outcome }: { closed: boolean; outcome: ThemeTaskOutcome | null }) {
  if (!closed) {
    
    return <span className="shrink-0 text-xs text-ink-3">{STR.daily.notSolved}</span>;
  }

  const solved = outcome === 'SOLVED';
  
  const label =
    outcome === 'SKIPPED'
      ? STR.daily.skippedToday
      : solved
        ? STR.daily.solvedToday
        : outcome === 'FAILED'
          ? STR.daily.notSolved
          : STR.daily.playedToday;

  return (
    <span
      className={cn(
        'shrink-0 rounded-md border px-2 py-0.5 text-xs font-medium',
        solved ? VERDICT_TONE_CLASS.success : 'border-border bg-surface-2 text-ink-2',
      )}
    >
      {label}
    </span>
  );
}


function TaskCard({
  task,
  number,
  outcome,
  onPick,
}: {
  task: ThemeTask;
  number: number;
  outcome: ThemeTaskOutcome | null;
  onPick: (positionId: string) => void;
}) {
  const { position, closed } = task;

  const card = (
    <Card
      className={cn(
        'flex h-full flex-col overflow-hidden',
        
        
        !closed && 'transition-colors group-hover:border-border-strong group-hover:bg-surface-2',
      )}
    >
      <div className="relative">
        <TaskPreview fen={position.fen} />
        
        <span className="figure absolute top-2 left-2 rounded-md border border-accent-edge bg-accent-soft px-1.5 py-0.5 text-[12px] font-medium text-accent-text">
          {number}
        </span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <TaskStatus closed={closed} outcome={outcome} />
          {closed ? (
            <AnalyzeButton
              fen={position.fen}
              label={`${STR.analysisBoard.openInAnalysis} · №${number}`}
              className="shrink-0"
            />
          ) : (
            
            <ChevronRight
              aria-hidden="true"
              className="size-4 shrink-0 text-ink-3 transition-colors group-hover:text-ink-2"
            />
          )}
        </div>
        <CardTitle className="line-clamp-2">{position.questionTitle}</CardTitle>
        
        <CardDescription className="text-ink-3">{position.topic}</CardDescription>
      </div>
    </Card>
  );

  return (
    <li className="min-w-0">
      {closed ? (
        card
      ) : (
        <button
          type="button"
          onClick={() => onPick(position.id)}
          aria-label={`${STR.daily.solveTask} №${number}: ${position.questionTitle}`}
          className="group block h-full w-full cursor-pointer rounded-lg text-left"
        >
          {card}
        </button>
      )}
    </li>
  );
}


function ThemeTasksHeader({
  topic,
  done,
  total,
  onStart,
  canStart,
}: {
  topic: string;
  done: number;
  total: number;
  onStart: () => void;
  canStart: boolean;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
      <div className="flex flex-col gap-1">
        
        <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.02em] text-ink">
          {topic}
        </h1>
        <p className="text-sm text-ink-2">
          {STR.daily.dayProgress}{' '}
          <span className="figure text-ink">
            {done} {STR.daily.ofTotal} {total}
          </span>
        </p>
      </div>
      <div className="flex items-center gap-3">
        
        <Link
          href={ROUTES.home}
          className="hit-target text-sm text-ink-2 underline-offset-4 transition-colors hover:text-ink hover:underline"
        >
          {STR.daily.backToPlan}
        </Link>
        
        {canStart ? (
          <Button type="button" onClick={onStart}>
            {STR.daily.startTasks}
          </Button>
        ) : null}
      </div>
    </div>
  );
}


export function ThemeTaskList({
  topic,
  tasks,
  done,
  onStart,
  onSelect,
  outcomeOf,
}: {
  topic: string;
  tasks: ThemeTask[];
  done: number;
  onStart: () => void;
  
  onSelect: (positionId: string) => void;
  
  outcomeOf: (positionId: string) => ThemeTaskOutcome | null;
}) {
  const unsolved = tasks.filter((task) => !task.closed).length;

  
  
  
  return (
    <div className="flex flex-col gap-5">
      <ThemeTasksHeader
        topic={topic}
        done={done}
        total={tasks.length}
        onStart={onStart}
        canStart={unsolved > 0}
      />

      {tasks.length === 0 ? (
        <p role="status" className="text-sm text-ink-2">
          {STR.daily.themeEmpty}
        </p>
      ) : (
        <>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-4">
            {tasks.map((task, position) => (
              <TaskCard
                key={task.position.id}
                task={task}
                number={position + 1}
                outcome={outcomeOf(task.position.id)}
                onPick={onSelect}
              />
            ))}
          </ul>
          <p className="max-w-[68ch] text-sm text-ink-2">{STR.daily.tasksLead}</p>
          {unsolved === 0 ? (
            <p role="status" className="text-sm text-good-text">
              {STR.daily.themeDone}
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}
