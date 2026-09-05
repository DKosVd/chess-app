import { useState, type FormEvent } from 'react';
import { Link } from 'wouter';
import { useAuth } from '@/features/auth/auth-context';
import { ApiError } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { STR } from '@/ui/strings';

export function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login({ email, password });
      
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 401
          ? STR.auth.errorInvalidCredentials
          : STR.auth.errorGeneric,
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-sm flex-col py-8">
      <Card>
        <CardHeader>
          <CardTitle>{STR.auth.loginTitle}</CardTitle>
          <CardDescription>{STR.auth.loginHint}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="login-email">{STR.auth.emailLabel}</Label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="login-password">{STR.auth.passwordLabel}</Label>
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>

            {error && (
              <p role="alert" className="text-sm text-danger">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? STR.common.loading : STR.auth.loginSubmit}
            </Button>
          </form>

          <p className="mt-5 text-center">
            <Link
              href="/register"
              className="text-sm text-ink-muted underline-offset-4 hover:text-ink hover:underline"
            >
              {STR.auth.toRegister}
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
