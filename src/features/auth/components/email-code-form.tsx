import type { FieldErrors, RegisterOptions, UseFormRegister } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { CodeFormValues, ResendState } from '@/features/auth/utils/two-factor';
import { STR } from '@/ui/strings';


export function EmailCodeForm({
  title,
  hint,
  idPrefix,
  email,
  register,
  rules,
  errors,
  error,
  resendState,
  isVerifying,
  onSubmit,
  onResend,
  back,
}: {
  title: string;
  hint: string;
  
  idPrefix: string;
  email: string | null;
  register: UseFormRegister<CodeFormValues>;
  rules: RegisterOptions<CodeFormValues, 'code'>;
  errors: FieldErrors<CodeFormValues>;
  
  error: string | null | undefined;
  resendState: ResendState;
  isVerifying: boolean;
  onSubmit: React.FormEventHandler<HTMLFormElement>;
  onResend: () => void;
  
  back?: { label: string; onClick: () => void };
}) {
  const hintId = `${idPrefix}-code-hint`;

  const resendHint =
    resendState === 'sent'
      ? STR.auth.mfaResent
      : resendState === 'tooMany'
        ? STR.auth.mfaResendTooMany
        : resendState === 'error'
          ? STR.auth.mfaResendError
          : null;

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1.5">
        <h2 className="text-[17px] font-semibold text-ink">{title}</h2>
        <p id={hintId} className="text-sm text-ink-2">
          {hint}
        </p>
        {email ? (
          <p className="break-all text-[15px] text-ink-3">
            {STR.auth.mfaEmailPrefix} {email}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${idPrefix}-code`}>{STR.auth.mfaCodeLabel}</Label>
        <Input
          id={`${idPrefix}-code`}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder={STR.auth.mfaCodePlaceholder}
          autoFocus
          aria-invalid={errors.code ? true : undefined}
          aria-describedby={errors.code ? `${hintId} ${idPrefix}-code-error` : hintId}
          {...register('code', rules)}
        />
        {errors.code?.message ? (
          <p id={`${idPrefix}-code-error`} role="alert" className="text-sm text-miss-text">
            {errors.code.message}
          </p>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="text-sm text-miss-text">
          {error}
        </p>
      ) : null}
      {resendHint ? (
        <p role="status" className="text-[15px] text-ink-2">
          {resendHint}
        </p>
      ) : null}

      <Button type="submit" className="w-full" loading={isVerifying}>
        {STR.auth.mfaSubmit}
      </Button>
      <div className="flex flex-wrap justify-between gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          loading={resendState === 'sending'}
          onClick={onResend}
        >
          {STR.auth.mfaResend}
        </Button>
        {back ? (
          <Button type="button" variant="ghost" size="sm" onClick={back.onClick}>
            {back.label}
          </Button>
        ) : null}
      </div>
    </form>
  );
}
