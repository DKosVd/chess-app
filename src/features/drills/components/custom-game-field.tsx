import { useId } from 'react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { CustomGameError } from '@/features/drills/utils/custom-game';
import { STR } from '@/ui/strings';


const CUSTOM_GAME_ERRORS: Record<CustomGameError, string> = {
  empty: STR.drills.customGame.errors.empty,
  invalid: STR.drills.customGame.errors.invalid,
  invalidFen: STR.drills.customGame.errors.invalidFen,
  illegalMove: STR.drills.customGame.errors.illegalMove,
  noMoves: STR.drills.customGame.errors.noMoves,
};


const LABEL_CLASS = 'text-sm font-medium text-ink';


export function CustomGameField({
  value,
  error,
  active,
  onChange,
}: {
  value: string;
  
  error: CustomGameError | null;
  
  active: boolean;
  onChange: (value: string) => void;
}) {
  const fieldId = useId();
  const errorText = error ? CUSTOM_GAME_ERRORS[error] : null;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={fieldId} className={LABEL_CLASS}>
        {STR.drills.customGame.label}
      </Label>
      <Textarea
        id={fieldId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={4}
        placeholder={STR.drills.customGame.placeholder}
        spellCheck={false}
        aria-invalid={errorText ? true : undefined}
        className="font-mono text-xs"
      />
      {errorText ? (
        <p role="alert" className="text-xs text-miss-text">
          {errorText}
        </p>
      ) : (
        <p className="max-w-md text-xs text-ink-3">
          {active ? STR.drills.customGame.hintActive : STR.drills.customGame.hint}
        </p>
      )}
    </div>
  );
}
