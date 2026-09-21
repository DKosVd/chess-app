import { memo, type MouseEvent, type ReactNode } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import type { Side } from './chess-utils';




const NAV_BUTTON = 'h-11 w-11 shrink-0';


function NavButton({
  label,
  hint,
  disabled,
  onClick,
  children,
}: {
  label: string;
  hint: string;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      className={NAV_BUTTON}
      aria-label={label}
      title={hint}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}

export interface GameHistoryNavProps {
  
  canPrev?: boolean;
  
  canNext?: boolean;
  
  onStart?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onEnd?: () => void;
  
  onVariation?: (direction: 1 | -1) => void;
  canVariation?: boolean;
  
  ply?: number;
  className?: string;
}


export const GameHistoryNav = memo(function GameHistoryNav({
  canPrev = false,
  canNext = false,
  onStart,
  onPrev,
  onNext,
  onEnd,
  onVariation,
  canVariation = false,
  ply,
  className,
}: GameHistoryNavProps) {
  return (
    <div className={cn('flex flex-wrap items-center gap-1.5', className)}>
      {onStart ? (
        <NavButton
          label={STR.gameHistory.toStart}
          hint={STR.gameHistory.toStartHint}
          disabled={!canPrev}
          onClick={onStart}
        >
          <ChevronsLeft aria-hidden />
        </NavButton>
      ) : null}
      {onPrev ? (
        <NavButton
          label={STR.gameHistory.prevMove}
          hint={STR.gameHistory.prevMoveHint}
          disabled={!canPrev}
          onClick={onPrev}
        >
          <ChevronLeft aria-hidden />
        </NavButton>
      ) : null}
      {onNext ? (
        <NavButton
          label={STR.gameHistory.nextMove}
          hint={STR.gameHistory.nextMoveHint}
          disabled={!canNext}
          onClick={onNext}
        >
          <ChevronRight aria-hidden />
        </NavButton>
      ) : null}
      {onEnd ? (
        <NavButton
          label={STR.gameHistory.toEnd}
          hint={STR.gameHistory.toEndHint}
          disabled={!canNext}
          onClick={onEnd}
        >
          <ChevronsRight aria-hidden />
        </NavButton>
      ) : null}
      {onVariation ? (
        
        <div className="flex items-center gap-1.5">
          <NavButton
            label={STR.gameHistory.variationPrev}
            hint={STR.gameHistory.variationPrevHint}
            disabled={!canVariation}
            onClick={() => onVariation(-1)}
          >
            <ChevronUp aria-hidden />
          </NavButton>
          <NavButton
            label={STR.gameHistory.variationNext}
            hint={STR.gameHistory.variationNextHint}
            disabled={!canVariation}
            onClick={() => onVariation(1)}
          >
            <ChevronDown aria-hidden />
          </NavButton>
        </div>
      ) : null}
      {ply === undefined ? null : (
        <span className="ml-auto font-mono text-xs text-ink-3 figure" aria-hidden>
          {ply}
        </span>
      )}
    </div>
  );
});


export interface GameStep {
  san: string;
  color: Side;
}


interface HistoryRow {
  n: number;
  white?: GameStep;
  black?: GameStep;
  whiteIndex?: number;
  blackIndex?: number;
}


function groupSteps(steps: GameStep[]): HistoryRow[] {
  const rows: HistoryRow[] = [];
  let n = 1;
  let index = 0;

  if (steps[0]?.color === 'b') {
    rows.push({ n, black: steps[0], blackIndex: 0 });
    n += 1;
    index = 1;
  }

  for (; index < steps.length; index += 1) {
    const step = steps[index];
    if (step.color === 'b') {
      
      rows.push({ n, black: step, blackIndex: index });
      n += 1;
      continue;
    }
    const row: HistoryRow = { n, white: step, whiteIndex: index };
    const replied = steps[index + 1];
    if (replied?.color === 'b') {
      row.black = replied;
      row.blackIndex = index + 1;
      index += 1;
    }
    rows.push(row);
    n += 1;
  }

  return rows;
}

export interface GameHistoryProps extends GameHistoryNavProps {
  
  steps: GameStep[];
  
  current: number;
  
  onJump?: (index: number) => void;
  
  title?: string;
  
  empty?: string;
}


function StepCell({
  step,
  index,
  current,
  tone,
  jump,
}: {
  step?: GameStep;
  index?: number;
  current: number;
  tone: string;
  
  jump: boolean;
}) {
  const isCurrent = index !== undefined && index === current;
  const className = cn(
    
    'flex items-center rounded px-1 py-1 text-left',
    tone,
    isCurrent && 'bg-accent-soft font-semibold text-ink',
  );
  if (!step || index === undefined) return <span className={className}>{step?.san ?? ''}</span>;
  if (!jump) return <span className={className}>{step.san}</span>;
  return (
    <button
      type="button"
      
      data-step-index={index}
      aria-current={isCurrent ? 'step' : undefined}
      title={STR.gameHistory.jumpHint}
      className={cn(className, 'hover:text-ink')}
    >
      {step.san}
    </button>
  );
}


export const GameHistory = memo(function GameHistory({
  steps,
  current,
  onJump,
  title = STR.gameHistory.title,
  empty = STR.gameHistory.empty,
  ...nav
}: GameHistoryProps) {
  const rows = groupSteps(steps);
  const hasNav = Boolean(nav.onStart || nav.onPrev || nav.onNext || nav.onEnd || nav.onVariation);
  
  const jump = Boolean(onJump);

  
  const handleClick = (event: MouseEvent<HTMLOListElement>): void => {
    if (!onJump) return;
    const cell =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>('[data-step-index]')
        : null;
    const index = cell ? Number(cell.dataset.stepIndex) : Number.NaN;
    if (Number.isFinite(index)) onJump(index);
  };

  return (
    <div className="flex flex-col gap-2 rounded-md border border-border bg-surface-2 px-3 py-2.5">
      {hasNav ? <GameHistoryNav {...nav} /> : null}
      <p className="text-xs font-semibold tracking-wide text-ink-3 uppercase">{title}</p>
      {rows.length === 0 ? (
        <p className="text-xs text-ink-2">{empty}</p>
      ) : (
        <ol
          onClick={jump ? handleClick : undefined}
          className="flex max-h-[18rem] flex-col gap-0.5 overflow-y-auto pr-1 font-mono text-[13px] text-ink"
        >
          {rows.map((row) => (
            
            <li
              key={row.whiteIndex ?? row.blackIndex}
              className="grid grid-cols-[1.6rem_1fr_1fr] items-center gap-x-2"
            >
              <span className="text-ink-3">{row.n}.</span>
              <StepCell
                step={row.white}
                index={row.whiteIndex}
                current={current}
                tone="text-ink"
                jump={jump}
              />
              <StepCell
                step={row.black}
                index={row.blackIndex}
                current={current}
                tone="text-ink-2"
                jump={jump}
              />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
});
