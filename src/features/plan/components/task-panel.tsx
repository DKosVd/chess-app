import type { ReactNode } from 'react';
import { useBoardSoundSetting } from '@/features/board/hooks/sound-store';
import {
  TaskArrowIcon,
  TaskAvatarIcon,
  TaskLampIcon,
  TaskSoundIcon,
  TaskUndoIcon,
} from '@/features/plan/components/task-panel-icons';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';




export function TaskProgress({ index, total }: { index: number; total: number }) {
  const segments = Math.max(1, total);

  return (
    <div data-task-progress className="flex min-w-0 items-center gap-3">
      <span aria-hidden="true" className="flex min-w-0 items-center gap-1">
        {Array.from({ length: segments }, (_, step) => (
          <span
            key={step}
            className={cn(
              'h-2.5 min-w-3 flex-1 rounded-full sm:w-8 sm:flex-none',
              step <= index ? 'bg-accent' : 'bg-surface-3',
            )}
          />
        ))}
      </span>
      <span className="figure shrink-0 text-[18px] leading-none font-semibold text-ink">
        {`${index + 1}/${total}`}
      </span>
    </div>
  );
}


export function TaskTopRow({
  exit,
  index,
  total,
  children,
}: {
  exit: { label: string; onExit: () => void };
  index: number;
  total: number;
  
  children?: ReactNode;
}) {
  return (
    <div
      data-task-top
      className="flex h-[50px] items-center gap-4 rounded-[30px] bg-surface pr-5 pl-2"
    >
      <button
        type="button"
        onClick={exit.onExit}
        aria-label={exit.label}
        title={exit.label}
        className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none"
      >
        <TaskArrowIcon className="size-5 sm:size-6" />
      </button>
      <TaskProgress index={index} total={total} />
      {children ? <div className="ml-auto flex items-center gap-1">{children}</div> : null}
    </div>
  );
}


export function TaskSoundButton() {
  const { enabled, setEnabled } = useBoardSoundSetting();

  return (
    <button
      type="button"
      aria-label={STR.board.sound}
      aria-pressed={enabled}
      onClick={() => setEnabled(!enabled)}
      className={cn(
        'ml-auto grid size-10 shrink-0 cursor-pointer place-items-center rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none',
        enabled ? 'text-ink' : 'text-ink-3',
      )}
    >
      <TaskSoundIcon className="size-6" />
    </button>
  );
}


export function TaskHeroCard({
  label,
  title,
  children,
}: {
  label: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <section
      data-task-hero
      className="flex flex-col gap-4 rounded-card p-5 text-[color:var(--streak-ink)]"
      style={{ backgroundImage: 'var(--streak-gradient)' }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[18px] leading-tight font-medium opacity-90">{label}:</p>
          <h2 className="mt-1 text-[24px] leading-[1.2] font-semibold">{title}</h2>
        </div>
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-full bg-surface text-ink-2"
        >
          <TaskAvatarIcon className="size-6" />
        </span>
      </div>
      {children ? <div className="flex flex-wrap items-center gap-2">{children}</div> : null}
    </section>
  );
}


function NavButton({
  label,
  icon,
  onClick,
  disabled,
  mirrored = false,
}: {
  label: string;
  icon: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  mirrored?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-surface text-ink-2 transition-colors sm:size-[50px] hover:bg-surface-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none',
        'disabled:cursor-default disabled:opacity-40 disabled:hover:bg-surface disabled:hover:text-ink-2',
        mirrored && 'rotate-180',
      )}
    >
      {icon}
    </button>
  );
}


export function TaskBottomBar({
  nav,
  hint,
}: {
  nav: {
    canPrev: boolean;
    canNext: boolean;
    onStart: () => void;
    onPrev: () => void;
    onNext: () => void;
    onEnd: () => void;
  };
  hint?: ReactNode;
}) {
  return (
    <div data-task-bottom className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <NavButton
          label={STR.gameHistory.toStart}
          icon={<TaskUndoIcon className="size-5 sm:size-6" />}
          onClick={nav.onStart}
          disabled={!nav.canPrev}
        />
        <NavButton
          label={STR.gameHistory.prevMove}
          icon={<TaskArrowIcon className="size-5 sm:size-6" />}
          onClick={nav.onPrev}
          disabled={!nav.canPrev}
        />
      </div>
      {hint}
      <div className="flex items-center gap-2">
        <NavButton
          label={STR.gameHistory.nextMove}
          icon={<TaskArrowIcon className="size-5 sm:size-6" />}
          onClick={nav.onNext}
          disabled={!nav.canNext}
          mirrored
        />
        <NavButton
          label={STR.gameHistory.toEnd}
          icon={<TaskUndoIcon className="size-5 sm:size-6" />}
          onClick={nav.onEnd}
          disabled={!nav.canNext}
          mirrored
        />
      </div>
    </div>
  );
}


export type TaskMascotState = 'hint' | 'correct' | 'wrong';

const MASCOT_ART: Record<TaskMascotState, string> = {
  hint: '/home/task-hint.png',
  correct: '/home/task-correct.png',
  wrong: '/home/task-wrong.png',
};


export function TaskMascot({ state, children }: { state: TaskMascotState; children?: ReactNode }) {
  return (
    <div data-task-mascot={state} className="flex items-end gap-3">
      <img
        src={MASCOT_ART[state]}
        alt=""
        width={163}
        height={189}
        className="pointer-events-none h-[150px] w-auto shrink-0 select-none"
      />
      <p
        role="status"
        className="mb-6 min-w-0 flex-1 rounded-xl bg-surface px-4 py-3 text-[18px] leading-snug font-semibold text-ink"
      >
        {state === 'hint' ? (
          <>
            {STR.task.panelHintLead}{' '}
            <span className="text-accent-text">{STR.task.panelHintAccent}</span>{' '}
            {STR.task.panelHintTail}
          </>
        ) : state === 'correct' ? (
          STR.session.solvedText
        ) : (
          STR.session.wrongText
        )}
      </p>
      {children}
    </div>
  );
}


export function TaskHintIcon({ className }: { className?: string }) {
  return <TaskLampIcon className={className} />;
}
