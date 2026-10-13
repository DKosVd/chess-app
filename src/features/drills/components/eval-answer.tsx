import { useId, type KeyboardEvent } from 'react';
import type { DrillAnswer } from '@/features/drills/hooks/use-drill-solver';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import {
  EVAL_CATEGORIES,
  EVAL_SLIDER_PA,
  type EvalAnswerMode,
  type EvalCategoryId,
} from '@/features/drills/constants';
import { evalCategoryDisplay, evalCategoryLabel } from '@/features/drills/utils/eval-label';
import { useEvalAnswer, type EvalAnswerControl } from '@/features/drills/hooks/use-eval-answer';




const MODES: readonly { id: EvalAnswerMode; label: string }[] = [
  { id: 'buttons', label: STR.drills.evalModeButtons },
  { id: 'slider', label: STR.drills.evalModeSlider },
];


function EvalAnswerHeader() {
  return <p className="text-[13px] font-medium text-ink-3">{STR.drills.evalQuestion}</p>;
}


function EvalAnswerModeSwitch({
  mode,
  onSelect,
}: {
  mode: EvalAnswerMode;
  onSelect: (mode: EvalAnswerMode) => void;
}) {
  return (
    <div role="group" aria-label={STR.drills.evalMode} className="flex gap-1.5">
      {MODES.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-pressed={mode === item.id}
          onClick={() => onSelect(item.id)}
          className={cn(
            'rounded-md border px-3 py-1 text-xs font-medium transition-colors',
            mode === item.id
              ? 'border-accent bg-accent-soft text-ink'
              : 'border-border-strong bg-surface-2 text-ink-2 hover:text-ink',
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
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
    <div className="flex flex-col gap-1.5">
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
            onClick={() => onPick(category.id)}
            className={cn(
              'flex flex-col items-start gap-0.5 rounded-md border px-3 py-1.5 text-left transition-colors',
              isPicked
                ? 'border-accent bg-accent-soft text-ink'
                : 'border-border-strong bg-surface-2 text-ink-2 hover:text-ink',
              disabled && !isPicked ? 'opacity-50' : null,
            )}
          >
            <span className="text-sm">
              <span className="font-mono">{shown.symbol}</span> {label}
            </span>
            <span className="figure font-mono text-[13px] text-ink-2">{shown.rangeLabel}</span>
          </button>
        );
      })}
    </div>
  );
}


function EvalSliderControl({ control }: { control: EvalAnswerControl }) {
  const inputId = useId();
  const errorId = `${inputId}-error`;

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      control.submit();
    }
  };

  return (
    <div className="flex flex-col gap-3">
      
      <p className="figure min-h-10 text-sm text-ink" aria-live="polite">
        {control.valueLabel}
      </p>
      <Slider
        value={[control.sliderPa]}
        min={EVAL_SLIDER_PA.min}
        max={EVAL_SLIDER_PA.max}
        step={EVAL_SLIDER_PA.step}
        disabled={control.locked}
        aria-label={STR.drills.evalQuestion}
        aria-valuetext={control.valueLabel}
        onValueChange={([next]) => control.setPa(next)}
      />
      <p className="text-[13px] text-ink-2">{STR.drills.evalSliderHint}</p>
      <div className="flex items-end gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <label htmlFor={inputId} className="text-xs text-ink-3">
            {STR.drills.evalInputLabel}
          </label>
          <Input
            id={inputId}
            value={control.text}
            inputMode="decimal"
            autoComplete="off"
            placeholder={STR.drills.evalInputPlaceholder}
            disabled={control.locked}
            aria-invalid={control.inputError !== null}
            aria-describedby={control.inputError ? errorId : undefined}
            onChange={(event) => control.setText(event.target.value)}
            onKeyDown={onKeyDown}
            className="figure h-9"
          />
        </div>
        <Button size="sm" onClick={control.submit} disabled={!control.canSubmit}>
          {STR.drills.answerButton}
        </Button>
      </div>
      {control.inputError ? (
        <p id={errorId} role="alert" className="text-xs text-miss-text">
          {control.inputError}
        </p>
      ) : null}
    </div>
  );
}


function EvalAnswerBody({
  sideToMove,
  answered,
  onPickCategory,
  onPickValue,
}: {
  sideToMove: 'w' | 'b';
  answered: DrillAnswer | null;
  onPickCategory: (id: EvalCategoryId) => void;
  onPickValue: (pa: number) => void;
}) {
  const control = useEvalAnswer({
    sideToMove,
    answeredPa: answered?.pickedPa ?? null,
    onPickValue,
  });

  return (
    <div className="flex flex-col gap-2">
      <EvalAnswerModeSwitch mode={control.mode} onSelect={control.selectMode} />
      {control.mode === 'buttons' ? (
        <EvalChoices
          onPick={onPickCategory}
          picked={answered?.picked ?? null}
          disabled={control.locked}
          sideToMove={sideToMove}
        />
      ) : (
        <EvalSliderControl control={control} />
      )}
    </div>
  );
}


export function EvalAnswer(props: {
  sideToMove: 'w' | 'b';
  answered: DrillAnswer | null;
  onPickCategory: (id: EvalCategoryId) => void;
  onPickValue: (pa: number) => void;
}) {
  return (
    <section className="flex flex-col gap-2">
      <EvalAnswerHeader />
      <EvalAnswerBody {...props} />
    </section>
  );
}
