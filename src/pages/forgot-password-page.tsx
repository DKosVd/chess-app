import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useForgotPasswordForm } from '@/features/auth/hooks/use-forgot-password-form';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';

function ForgotHeader() {
  return (
    <CardHeader>
      <CardTitle as="h1">{STR.auth.forgotTitle}</CardTitle>
      <CardDescription>{STR.auth.forgotHint}</CardDescription>
    </CardHeader>
  );
}

function ForgotFooter() {
  return (
    <p className="mt-5 text-center">
      <Link
        href={ROUTES.login}
        className="text-sm text-accent-text underline-offset-4 hover:underline"
      >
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
    <form onSubmit={form.onSubmit} className="flex flex-col gap-4" noValidate>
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
          <p id="forgot-email-error" role="alert" className="text-sm text-miss-text">
            {form.errors.email.message}
          </p>
        ) : null}
      </div>

      {form.serverError ? (
        <p role="alert" className="text-sm text-miss-text">
          {form.serverError}
        </p>
      ) : null}

      <Button type="submit" className="w-full" loading={form.isSubmitting}>
        {STR.auth.forgotSubmit}
      </Button>
      <ForgotFooter />
    </form>
  );
}


export function ForgotPasswordPage() {
  return (
    <div className="flex w-full flex-col items-center">
      <Card className="w-full max-w-sm">
        <ForgotHeader />
        <CardContent>
          <ForgotPasswordBody />
        </CardContent>
      </Card>
    </div>
  );
}
