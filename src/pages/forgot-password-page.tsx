import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthCard } from '@/features/auth/components/auth-card';
import { AUTH_ACTION, AUTH_QUIET_LINK } from '@/features/auth/constants';
import { useForgotPasswordForm } from '@/features/auth/hooks/use-forgot-password-form';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';

function ForgotFooter() {
  return (
    <p className="mt-5 text-center">
      <Link href={ROUTES.login} className={AUTH_QUIET_LINK}>
        {STR.auth.toLoginShort}
      </Link>
    </p>
  );
}

function ForgotPasswordBody() {
  const form = useForgotPasswordForm();

  if (form.sent) {
    return (
      <div className="flex flex-col gap-4">
        <p
          role="status"
          className="rounded-md border border-good-edge bg-good-soft px-3 py-2 text-sm text-good-text"
        >
          {STR.auth.forgotSent}
        </p>
        <ForgotFooter />
      </div>
    );
  }

  return (
    <form onSubmit={form.onSubmit} className="flex flex-col gap-5" noValidate>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="forgot-email">{STR.auth.emailLabel}</Label>
        <Input
          id="forgot-email"
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={form.errors.email ? true : undefined}
          aria-describedby={form.errors.email ? 'forgot-email-error' : undefined}
          {...form.register('email', form.emailRules)}
        />
        {form.errors.email?.message ? (
          <p id="forgot-email-error" role="alert" className="text-[13px] text-miss-text">
            {form.errors.email.message}
          </p>
        ) : null}
      </div>

      {form.serverError ? (
        <p role="alert" className="text-[13px] text-miss-text">
          {form.serverError}
        </p>
      ) : null}

      <Button type="submit" className={AUTH_ACTION} loading={form.isSubmitting}>
        {STR.auth.forgotSubmit}
      </Button>
      <ForgotFooter />
    </form>
  );
}


export function ForgotPasswordPage() {
  return (
    <div className="flex w-full flex-col items-center">
      <AuthCard title={STR.auth.forgotTitle} hint={STR.auth.forgotHint}>
        <ForgotPasswordBody />
      </AuthCard>
    </div>
  );
}
