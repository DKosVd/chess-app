import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { AuthCard } from '@/features/auth/components/auth-card';
import { AUTH_ACTION, AUTH_QUIET_LINK } from '@/features/auth/constants';
import { PasswordField } from '@/features/auth/components/password-field';
import { usePasswordReveal } from '@/features/auth/hooks/use-password-reveal';
import { useResetPasswordForm } from '@/features/auth/hooks/use-reset-password-form';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';

function ResetFooter() {
  return (
    <p className="mt-5 text-center">
      <Link href={ROUTES.login} className={AUTH_QUIET_LINK}>
        {STR.auth.toLoginShort}
      </Link>
    </p>
  );
}

function ResetPasswordBody() {
  const form = useResetPasswordForm();
  const reveal = usePasswordReveal();

  if (!form.token) {
    return (
      <div className="flex flex-col gap-4">
        <p role="alert" className="text-sm text-miss-text">
          {STR.auth.resetMissingToken}
        </p>
        <Link href={ROUTES.forgotPassword} className={AUTH_QUIET_LINK}>
          {STR.auth.forgotSubmit}
        </Link>
      </div>
    );
  }

  if (form.done) {
    return (
      <div className="flex flex-col gap-4">
        <p role="status" className="text-sm text-good-text">
          {STR.auth.resetDone}
        </p>
        <ResetFooter />
      </div>
    );
  }

  return (
    <form onSubmit={form.onSubmit} className="flex flex-col gap-5" noValidate>
      <PasswordField
        id="reset-password"
        label={STR.auth.passwordLabel}
        hint={STR.auth.passwordRule}
        autoComplete="new-password"
        error={form.errors.password?.message}
        registration={form.register('password', form.passwordRules)}
        reveal={reveal}
      />
      <PasswordField
        id="reset-confirm"
        label={STR.auth.resetConfirmLabel}
        autoComplete="new-password"
        error={form.errors.confirm?.message}
        registration={form.register('confirm', form.confirmRules)}
        reveal={reveal}
      />

      {form.serverError ? (
        <p role="alert" className="text-[13px] text-miss-text">
          {form.serverError}
        </p>
      ) : null}

      <Button type="submit" className={AUTH_ACTION} loading={form.isSubmitting}>
        {STR.auth.resetSubmit}
      </Button>
      <ResetFooter />
    </form>
  );
}


export function ResetPasswordPage() {
  return (
    <div className="flex w-full flex-col items-center">
      <AuthCard title={STR.auth.resetTitle} hint={STR.auth.resetHint}>
        <ResetPasswordBody />
      </AuthCard>
    </div>
  );
}
