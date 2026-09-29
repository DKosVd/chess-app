import { Link } from 'wouter';
import { useLoginForm } from '@/features/auth/use-login-form';
import { PasswordField } from '@/features/auth/password-field';
import { usePasswordReveal } from '@/features/auth/use-password-reveal';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { IS_MOCKS } from '@/constants';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


function LoginHeader() {
  return (
    <CardHeader>
      <CardTitle as="h1">{STR.auth.loginTitle}</CardTitle>
      <CardDescription>{STR.auth.loginHint}</CardDescription>
    </CardHeader>
  );
}


function LoginFooter() {
  return (
    <p className="mt-5 text-center">
      <Link
        href={ROUTES.register}
        className="text-sm text-accent-text underline-offset-4 hover:underline"
      >
        {STR.auth.toRegister}
      </Link>
    </p>
  );
}


function LoginBody() {
  const { register, onSubmit, errors, isSubmitting, serverError, emailRules, passwordRules } =
    useLoginForm();
  const reveal = usePasswordReveal();

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="login-email">{STR.auth.emailLabel}</Label>
        <Input
          id="login-email"
          type="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? 'login-email-error' : undefined}
          {...register('email', emailRules)}
        />
        {errors.email?.message && (
          <p id="login-email-error" role="alert" className="text-sm text-miss-text">
            {errors.email.message}
          </p>
        )}
      </div>

      <PasswordField
        id="login-password"
        label={STR.auth.passwordLabel}
        autoComplete="current-password"
        error={errors.password?.message}
        registration={register('password', passwordRules)}
        reveal={reveal}
      />

      {serverError && (
        <p role="alert" className="text-sm text-miss-text">
          {serverError}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? STR.common.loading : STR.auth.loginSubmit}
      </Button>
    </form>
  );
}


export function LoginPage() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <Card className="w-full max-w-sm">
        <LoginHeader />
        <CardContent>
          <LoginBody />
          <LoginFooter />
        </CardContent>
      </Card>
      
      {IS_MOCKS ? (
        <p className="max-w-sm text-center text-[13px] text-ink-3">{STR.auth.demoHint}</p>
      ) : null}
    </div>
  );
}
