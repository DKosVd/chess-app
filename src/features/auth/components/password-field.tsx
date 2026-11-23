import { Eye, EyeSlash } from '@phosphor-icons/react';
import type { UseFormRegisterReturn } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { PasswordReveal } from '@/features/auth/hooks/use-password-reveal';


export function PasswordField({
  id,
  label,
  hint,
  error,
  autoComplete,
  registration,
  reveal,
}: {
  id: string;
  label: string;
  
  hint?: string;
  error?: string;
  
  autoComplete: 'current-password' | 'new-password';
  registration: UseFormRegisterReturn;
  reveal: PasswordReveal;
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={reveal.inputType}
          autoComplete={autoComplete}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="pr-11"
          {...registration}
        />
        <button
          type="button"
          onClick={reveal.toggle}
          aria-pressed={reveal.revealed}
          aria-label={reveal.toggleLabel}
          title={reveal.toggleLabel}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-ink-3 transition-colors hover:text-ink"
        >
          {reveal.revealed ? (
            <EyeSlash aria-hidden="true" className="size-4" />
          ) : (
            <Eye aria-hidden="true" className="size-4" />
          )}
        </button>
      </div>
      {hint ? (
        <p id={hintId} className="text-[15px] text-ink-3">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="text-sm text-miss-text">
          {error}
        </p>
      ) : null}
    </div>
  );
}
