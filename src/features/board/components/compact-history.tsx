import { CaretLeft, CaretRight } from '@phosphor-icons/react';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';
import { NAV_BUTTON } from './game-history';
import { moveRows } from '@/features/board/utils/move-rows';
import type { MoveListToken } from '@/lib/move-tree';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';


export interface CompactHistoryProps {
  tokens: MoveListToken[];
  currentId?: string | null;
  
  onJump?: (nodeId: string) => void;
  onPrev?: () => void;
  onNext?: () => void;
  canPrev?: boolean;
  canNext?: boolean;
  
  title?: string;
  
  header?: ReactNode;
}

interface StripStep {
  nodeId: string;
  
  label: string;
  
  open?: boolean;
  
  close?: boolean;
}


function compactSteps(tokens: MoveListToken[]): StripStep[] {
  const steps: StripStep[] = [];
  for (const row of moveRows(tokens)) {
    if (row.white) {
      steps.push({
        nodeId: row.white.nodeId,
        label: `${row.number} ${row.white.san}`,
        open: row.open,
      });
    }
    if (row.black) steps.push({ nodeId: row.black.nodeId, label: row.black.san });
    if (row.close && steps.length > 0) steps[steps.length - 1]!.close = true;
  }
  return steps;
}


function StripNavButton({
  label,
  hint,
  disabled,
  onClick,
  children,
}: {
  label: string;
  hint: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Tooltip label={hint}>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className={NAV_BUTTON}
        aria-label={label}
        disabled={disabled}
        onClick={onClick}
      >
        {children}
      </Button>
    </Tooltip>
  );
}

export function CompactHistoryRow({
  tokens,
  currentId = null,
  onJump,
  onPrev,
  onNext,
  canPrev = false,
  canNext = false,
  title = STR.gameHistory.title,
  header,
}: CompactHistoryProps) {
  const steps = useMemo(() => compactSteps(tokens), [tokens]);
  const stripRef = useRef<HTMLDivElement>(null);
  const interactive = Boolean(onJump);

  
  
  
  useEffect(() => {
    const strip = stripRef.current;
    const current = strip?.querySelector<HTMLElement>('[data-current="true"]');
    if (!strip || !current) return;
    const left = current.offsetLeft - strip.clientWidth / 2 + current.offsetWidth / 2;
    strip.scrollLeft = Math.max(0, left);
  }, [currentId, steps]);

  return (
    <div className="flex items-center gap-1">
      {onPrev ? (
        <StripNavButton
          label={STR.gameHistory.prevMove}
          hint={STR.gameHistory.prevMoveHint}
          disabled={!canPrev}
          onClick={onPrev}
        >
          <CaretLeft aria-hidden />
        </StripNavButton>
      ) : null}

      <div
        ref={stripRef}
        role="group"
        aria-label={title}
        className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto rounded-lg border border-border bg-surface-2 px-2 py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {steps.length === 0 ? (
          <span className="text-[13px] text-ink-3">{STR.gameHistory.empty}</span>
        ) : (
          steps.map((step) => (
            <span key={step.nodeId} className="flex shrink-0 items-center gap-1">
              {step.open ? (
                <span aria-hidden="true" className="font-mono text-[13px] text-ink-3">
                  (
                </span>
              ) : null}
              {interactive ? (
                <button
                  type="button"
                  data-node-id={step.nodeId}
                  data-current={step.nodeId === currentId ? 'true' : undefined}
                  title={STR.gameHistory.jumpHint}
                  onClick={() => onJump?.(step.nodeId)}
                  className={cn(
                    'rounded px-1 text-[13px] font-mono whitespace-nowrap transition-colors',
                    step.nodeId === currentId
                      ? 'bg-accent-soft font-semibold text-accent-text'
                      : 'text-ink hover:bg-surface-3',
                  )}
                >
                  {step.label}
                </button>
              ) : (
                <span
                  data-node-id={step.nodeId}
                  data-current={step.nodeId === currentId ? 'true' : undefined}
                  className={cn(
                    'rounded px-1 text-[13px] font-mono whitespace-nowrap',
                    step.nodeId === currentId
                      ? 'bg-accent-soft font-semibold text-accent-text'
                      : 'text-ink-2',
                  )}
                >
                  {step.label}
                </span>
              )}
              {step.close ? (
                <span aria-hidden="true" className="font-mono text-[13px] text-ink-3">
                  )
                </span>
              ) : null}
            </span>
          ))
        )}
      </div>

      {onNext ? (
        <StripNavButton
          label={STR.gameHistory.nextMove}
          hint={STR.gameHistory.nextMoveHint}
          disabled={!canNext}
          onClick={onNext}
        >
          <CaretRight aria-hidden />
        </StripNavButton>
      ) : null}

      {header}
    </div>
  );
}
