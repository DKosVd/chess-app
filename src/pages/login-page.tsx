import { Link } from 'wouter';
import { useLoginForm } from '@/features/auth/use-login-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


function LoginHeader() {
  return (
    <CardHeader>
      <CardTitle>{STR.auth.loginTitle}</CardTitle>
      <CardDescription>{STR.auth.loginHint}</CardDescription>
    </CardHeader>
  );
}


function LoginFooter() {
  return (
    <p className="mt-5 text-center">
      <Link
        href={ROUTES.register}
        className="text-sm text-ink-muted underline-offset-4 hover:text-ink hover:underline"
      >
        {STR.auth.toRegister}
      </Link>
    </p>
  );
}


function LoginBody() {
  const {
    register,
    onSubmit,
    errors,
    isSubmitting,
    serverError,
    emailRules,
    passwordRules,
  } = useLoginForm();

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="login-email">{STR.auth.emailLabel}</Label>
        <Input
          id="login-email"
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
        <Label htmlFor="login-password">{STR.auth.passwordLabel}</Label>
        <Input
          id="login-password"
          type="password"
          autoComplete="current-password"
          aria-invalid={errors.password ? true : undefined}
          {...register('password', passwordRules)}
        />
        {errors.password?.message && (
          <p role="alert" className="text-sm text-danger">
            {errors.password.message}
          </p>
        )}
      </div>

      {serverError && (
        <p role="alert" className="text-sm text-danger">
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
    <div className="mx-auto flex max-w-sm flex-col py-8">
      <Card>
        <LoginHeader />
        <CardContent>
          <LoginBody />
          <LoginFooter />
        </CardContent>
      </Card>
    </div>
  );
}
