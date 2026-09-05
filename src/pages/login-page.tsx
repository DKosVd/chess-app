import { memo } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'wouter';
import { useAuth } from '@/features/auth/use-auth';
import { EMAIL_RE } from '@/constants';
import { ApiError } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { STR } from '@/ui/strings';

interface LoginFormValues {
  email: string;
  password: string;
}

type RootServerError = { serverError?: { message?: string } };


const LoginHeader = memo(function LoginHeader() {
  return (
    <CardHeader>
      <CardTitle>{STR.auth.loginTitle}</CardTitle>
      <CardDescription>{STR.auth.loginHint}</CardDescription>
    </CardHeader>
  );
});
LoginHeader.displayName = 'LoginHeader';


const LoginFooter = memo(function LoginFooter() {
  return (
    <p className="mt-5 text-center">
      <Link
        href="/register"
        className="text-sm text-ink-muted underline-offset-4 hover:text-ink hover:underline"
      >
        {STR.auth.toRegister}
      </Link>
    </p>
  );
});
LoginFooter.displayName = 'LoginFooter';

export function LoginPage() {
  const { login } = useAuth();
  const {
    register,
    handleSubmit,
    setError,
    
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    
    defaultValues: { email: '', password: '' },
    
  });

  async function onSubmit(values: LoginFormValues) {
    try {
      
      await login({ email: values.email.trim(), password: values.password });
    } catch (err) {
      
      setError('root.serverError', {
        type: 'server',
        message:
          err instanceof ApiError && err.status === 401
            ? STR.auth.errorInvalidCredentials
            : STR.auth.errorGeneric,
      });
    }
  }

  const serverError = (errors.root as RootServerError | undefined)?.serverError?.message;

  return (
    <div className="mx-auto flex max-w-sm flex-col py-8">
      <Card>
        <LoginHeader />
        <CardContent>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
            noValidate
          >
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="login-email">{STR.auth.emailLabel}</Label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                aria-invalid={errors.email ? true : undefined}
                {...register('email', {
                  required: STR.auth.errorRequired,
                  pattern: { value: EMAIL_RE, message: STR.auth.errorEmailFormat },
                })}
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
                {...register('password', { required: STR.auth.errorRequired })}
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

          <LoginFooter />
        </CardContent>
      </Card>
    </div>
  );
}
