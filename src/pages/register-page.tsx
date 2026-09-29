import { Link } from 'wouter';
import { useRegisterForm } from '@/features/auth/use-register-form';
import { PasswordField } from '@/features/auth/password-field';
import { usePasswordReveal } from '@/features/auth/use-password-reveal';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


function RegisterHeader() {
  return (
    <CardHeader>
      <CardTitle as="h1">{STR.auth.registerTitle}</CardTitle>
      <CardDescription>{STR.auth.registerHint}</CardDescription>
    </CardHeader>
  );
}


function RegisterFooter() {
  return (
    <p className="mt-5 text-center">
      <Link
        href={ROUTES.login}
        className="text-sm text-accent-text underline-offset-4 hover:underline"
      >
        {STR.auth.toLogin}
      </Link>
    </p>
  );
}


function RegisterBody() {
  const { register, onSubmit, errors, isSubmitting, serverError, emailRules, passwordRules } =
    useRegisterForm();
  const reveal = usePasswordReveal();

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="register-name">{STR.auth.displayNameLabel}</Label>
        <Input
          id="register-name"
          type="text"
          autoComplete="name"
          aria-describedby="register-name-hint"
          {...register('displayName')}
        />
        <p id="register-name-hint" className="text-[13px] text-ink-3">
          {STR.auth.displayNameHint}
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="register-email">{STR.auth.emailLabel}</Label>
        <Input
          id="register-email"
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? 'register-email-error' : undefined}
          {...register('email', emailRules)}
        />
        {errors.email?.message && (
          <p id="register-email-error" role="alert" className="text-sm text-miss-text">
            {errors.email.message}
          </p>
        )}
      </div>

      <PasswordField
        id="register-password"
        label={STR.auth.passwordLabel}
        hint={STR.auth.passwordRule}
        autoComplete="new-password"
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
        {isSubmitting ? STR.common.loading : STR.auth.registerSubmit}
      </Button>
    </form>
  );
}


export function RegisterPage() {
  return (
    <div className="flex w-full flex-col items-center">
      <Card className="w-full max-w-sm">
        <RegisterHeader />
        <CardContent>
          <RegisterBody />
          <RegisterFooter />
        </CardContent>
      </Card>
    </div>
  );
}
