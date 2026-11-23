import { Check } from '@phosphor-icons/react';
import type { DrillAnswer } from '@/features/drills/hooks/use-drill-solver';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { EVAL_CATEGORIES, type EvalCategoryId } from '@/features/drills/constants';
import { evalCategoryDisplay, evalCategoryLabel } from '@/features/drills/utils/eval-label';




function EvalAnswerHeader() {
  return <p className="text-[15px] font-medium text-ink-3">{STR.drills.evalQuestion}</p>;
}


function EvalChoices({
  onPick,
  picked,
  disabled,
  sideToMove,
}: {
  onPick: (id: EvalCategoryId) => void;
  picked: EvalCategoryId | null;
  disabled: boolean;
  sideToMove: 'w' | 'b';
}) {
  return (
    <div className="flex flex-col gap-1">
      {EVAL_CATEGORIES.map((category) => {
        const label = evalCategoryLabel(category, sideToMove);
        
        
        const shown = evalCategoryDisplay(category, sideToMove);
        const isPicked = picked === category.id;
        return (
          <button
            key={category.id}
            type="button"
            disabled={disabled}
            aria-label={`${shown.symbol} ${label}, ${shown.rangeLabel}`}
            aria-pressed={isPicked}
            
            title={`${label}, ${shown.rangeLabel}`}
            onClick={() => onPick(category.id)}
            className={cn(
              'flex items-center gap-2.5 rounded-md border px-3 py-2 text-left transition-colors',
              isPicked
                ? 'border-accent bg-accent-soft text-ink'
                : 'border-border-strong bg-surface-2 text-ink-2 hover:border-accent/60 hover:text-ink',
              disabled && !isPicked ? 'opacity-50' : null,
            )}
          >
            <span
              aria-hidden="true"
              className="figure w-6 shrink-0 text-center font-mono text-base text-ink"
            >
              {shown.symbol}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm">{label}</span>
            
            {isPicked ? (
              <Check aria-hidden="true" className="size-4 shrink-0 text-accent" />
            ) : (
              <span className="figure shrink-0 font-mono text-xs text-ink-3">
                {shown.rangeLabel}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}


export function EvalAnswer(props: {
  sideToMove: 'w' | 'b';
  answered: DrillAnswer | null;
  onPickCategory: (id: EvalCategoryId) => void;
}) {
  return (
    <section className="flex flex-col gap-2">
      <EvalAnswerHeader />
      <EvalChoices
        onPick={props.onPickCategory}
        picked={props.answered?.picked ?? null}
        disabled={props.answered !== null}
        sideToMove={props.sideToMove}
      />
    </section>
  );
}
