import { useState, type FormEvent } from 'react';
import { Link } from 'wouter';
import { useAuth } from '@/features/auth/auth-context';
import { ApiError } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { STR } from '@/ui/strings';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function RegisterPage() {
  const { register } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!EMAIL_RE.test(email.trim())) {
      setError(STR.auth.errorEmailFormat);
      return;
    }
    if (password.length < 8) {
      setError(STR.auth.errorPasswordLength);
      return;
    }

    setSubmitting(true);
    try {
      await register({
        email,
        password,
        displayName: displayName.trim() || undefined,
      });
      
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setError(STR.auth.errorEmailTaken);
      } else {
        setError(STR.auth.errorGeneric);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-sm flex-col py-8">
      <Card>
        <CardHeader>
          <CardTitle>{STR.auth.registerTitle}</CardTitle>
          <CardDescription>{STR.auth.registerHint}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="register-email">{STR.auth.emailLabel}</Label>
              <Input
                id="register-email"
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
              <Label htmlFor="register-password">{STR.auth.passwordLabel}</Label>
              <Input
                id="register-password"
                type="password"
                autoComplete="new-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="register-name">{STR.auth.displayNameLabel}</Label>
              <Input
                id="register-name"
                type="text"
                autoComplete="name"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
              />
            </div>

            {error && (
              <p role="alert" className="text-sm text-danger">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? STR.common.loading : STR.auth.registerSubmit}
            </Button>
          </form>

          <p className="mt-5 text-center">
            <Link
              href="/login"
              className="text-sm text-ink-muted underline-offset-4 hover:text-ink hover:underline"
            >
              {STR.auth.toLogin}
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
