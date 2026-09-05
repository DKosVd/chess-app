import { memo } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'wouter';
import { useAuth } from '@/features/auth/use-auth';
import { EMAIL_RE, PASSWORD_MIN } from '@/constants';
import { ApiError } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { STR } from '@/ui/strings';

interface RegisterFormValues {
  email: string;
  password: string;
  displayName: string;
}

type RootServerError = { serverError?: { message?: string } };


const RegisterHeader = memo(function RegisterHeader() {
  return (
    <CardHeader>
      <CardTitle>{STR.auth.registerTitle}</CardTitle>
      <CardDescription>{STR.auth.registerHint}</CardDescription>
    </CardHeader>
  );
});
RegisterHeader.displayName = 'RegisterHeader';


const RegisterFooter = memo(function RegisterFooter() {
  return (
    <p className="mt-5 text-center">
      <Link
        href="/login"
        className="text-sm text-ink-muted underline-offset-4 hover:text-ink hover:underline"
      >
        {STR.auth.toLogin}
      </Link>
    </p>
  );
});
RegisterFooter.displayName = 'RegisterFooter';

export function RegisterPage() {
  const { register: registerUser } = useAuth();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    defaultValues: { email: '', password: '', displayName: '' },
  });

  async function onSubmit(values: RegisterFormValues) {
    try {
      await registerUser({
        email: values.email.trim(),
        password: values.password,
        displayName: values.displayName.trim() || undefined,
      });
    } catch (err) {
      setError('root.serverError', {
        type: 'server',
        message:
          err instanceof ApiError && err.status === 409
            ? STR.auth.errorEmailTaken
            : STR.auth.errorGeneric,
      });
    }
  }

  const serverError = (errors.root as RootServerError | undefined)?.serverError?.message;

  return (
    <div className="mx-auto flex max-w-sm flex-col py-8">
      <Card>
        <RegisterHeader />
        <CardContent>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
            noValidate
          >
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="register-email">{STR.auth.emailLabel}</Label>
              <Input
                id="register-email"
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
              <Label htmlFor="register-password">{STR.auth.passwordLabel}</Label>
              <Input
                id="register-password"
                type="password"
                autoComplete="new-password"
                aria-invalid={errors.password ? true : undefined}
                {...register('password', {
                  required: STR.auth.errorRequired,
                  minLength: {
                    value: PASSWORD_MIN,
                    message: STR.auth.errorPasswordLength,
                  },
                })}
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

          <RegisterFooter />
        </CardContent>
      </Card>
    </div>
  );
}
