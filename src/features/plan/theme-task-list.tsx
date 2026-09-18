import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { AnalyzeButton } from '@/features/analysis/open-in-analysis';
import { fenToBoardSvg } from '@/lib/fen-svg';
import { cn } from '@/lib/cn';
import { svgDataUrl } from '@/lib/svg';
import type { ThemeTask } from './use-theme-tasks';
import type { ThemeTaskOutcome } from './use-theme-run';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { VERDICT_TONE_CLASS } from '@/ui/tone';




function TaskPreview({ fen }: { fen: string }) {
  const src = svgDataUrl(fenToBoardSvg(fen, 56));
  if (!src) return null;
  return (
    <img
      src={src}
      alt=""
      aria-hidden
      width={56}
      height={56}
      loading="lazy"
      className="hidden h-14 w-14 shrink-0 rounded-sm ring-1 ring-border sm:block"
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


function TaskRow({
  task,
  number,
  outcome,
}: {
  task: ThemeTask;
  number: number;
  outcome: ThemeTaskOutcome | null;
}) {
  const { position, closed } = task;

  return (
    <li className="flex flex-wrap items-center gap-3 rounded-md border border-border bg-surface px-3 py-2">
      <span className="figure w-6 shrink-0 text-right text-[13px] text-ink-3">{number}</span>
      <TaskPreview fen={position.fen} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink">{position.questionTitle}</p>
        
        <p className="truncate text-[13px] text-ink-3">{position.topic}</p>
      </div>
      <TaskStatus closed={closed} outcome={outcome} />
      
      {closed ? (
        <AnalyzeButton
          fen={position.fen}
          label={`${STR.analysisBoard.openInAnalysis} · №${number}`}
          className="shrink-0"
        />
      ) : null}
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
          className="text-sm text-ink-2 underline-offset-4 transition-colors hover:text-ink hover:underline"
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
  outcomeOf,
}: {
  topic: string;
  tasks: ThemeTask[];
  done: number;
  onStart: () => void;
  
  outcomeOf: (positionId: string) => ThemeTaskOutcome | null;
}) {
  const unsolved = tasks.filter((task) => !task.closed).length;

  
  return (
    <div className="flex max-w-3xl flex-col gap-5">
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
          <ul className="flex flex-col gap-1.5">
            {tasks.map((task, position) => (
              <TaskRow
                key={task.position.id}
                task={task}
                number={position + 1}
                outcome={outcomeOf(task.position.id)}
              />
            ))}
          </ul>
          <p className="max-w-[68ch] text-sm text-ink-2">{STR.daily.tasksLead}</p>
          {unsolved === 0 ? (
            <p role="status" className="text-sm text-good">
              {STR.daily.themeDone}
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}
