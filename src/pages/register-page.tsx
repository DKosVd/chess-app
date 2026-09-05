import { Link } from 'wouter';
import { useRegisterForm } from '@/features/auth/use-register-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


function RegisterHeader() {
  return (
    <CardHeader>
      <CardTitle>{STR.auth.registerTitle}</CardTitle>
      <CardDescription>{STR.auth.registerHint}</CardDescription>
    </CardHeader>
  );
}


function RegisterFooter() {
  return (
    <p className="mt-5 text-center">
      <Link
        href={ROUTES.login}
        className="text-sm text-ink-muted underline-offset-4 hover:text-ink hover:underline"
      >
        {STR.auth.toLogin}
      </Link>
    </p>
  );
}


function RegisterBody() {
  const {
    register,
    onSubmit,
    errors,
    isSubmitting,
    serverError,
    emailRules,
    passwordRules,
  } = useRegisterForm();

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="register-email">{STR.auth.emailLabel}</Label>
        <Input
          id="register-email"
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={errors.email ? true : undefined}
          {...register('email', emailRules)}
        />
        {errors.email?.message && (
          <p role="alert" className="text-sm text-danger">
            {errors.email.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="register-password">{STR.auth.passwordLabel}</Label>
        <Input
          id="register-password"
          type="password"
          autoComplete="new-password"
          aria-invalid={errors.password ? true : undefined}
          {...register('password', passwordRules)}
        />
        {errors.password?.message && (
          <p role="alert" className="text-sm text-danger">
            {errors.password.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="register-name">{STR.auth.displayNameLabel}</Label>
        <Input
          id="register-name"
          type="text"
          autoComplete="name"
          {...register('displayName')}
        />
      </div>

      {serverError && (
        <p role="alert" className="text-sm text-danger">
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
    <div className="mx-auto flex max-w-sm flex-col py-8">
      <Card>
        <RegisterHeader />
        <CardContent>
          <RegisterBody />
          <RegisterFooter />
        </CardContent>
      </Card>
    </div>
  );
}
