import { Link } from 'wouter';
import { useLoginForm } from '@/features/auth/hooks/use-login-form';
import { PasswordField } from '@/features/auth/components/password-field';
import { usePasswordReveal } from '@/features/auth/hooks/use-password-reveal';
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

type LoginState = ReturnType<typeof useLoginForm>;


function CredentialsForm({ form }: { form: LoginState }) {
  const reveal = usePasswordReveal();

  return (
    <form onSubmit={form.onSubmit} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="login-email">{STR.auth.emailLabel}</Label>
        <Input
          id="login-email"
          type="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={form.errors.email ? true : undefined}
          aria-describedby={form.errors.email ? 'login-email-error' : undefined}
          {...form.register('email', form.emailRules)}
        />
        {form.errors.email?.message && (
          <p id="login-email-error" role="alert" className="text-sm text-miss-text">
            {form.errors.email.message}
          </p>
        )}
      </div>

      <PasswordField
        id="login-password"
        label={STR.auth.passwordLabel}
        autoComplete="current-password"
        error={form.errors.password?.message}
        registration={form.register('password', form.passwordRules)}
        reveal={reveal}
      />

      <p className="-mt-2 text-right">
        <Link
          href={ROUTES.forgotPassword}
          className="text-[13px] text-accent-text underline-offset-4 hover:underline"
        >
          {STR.auth.forgotPassword}
        </Link>
      </p>

      {form.serverError && (
        <p role="alert" className="text-sm text-miss-text">
          {form.serverError}
        </p>
      )}

      <Button type="submit" className="w-full" loading={form.isSubmitting}>
        {STR.auth.loginSubmit}
      </Button>
    </form>
  );
}


function TwoFactorForm({ form }: { form: LoginState }) {
  const resendHint =
    form.resendState === 'sent'
      ? STR.auth.mfaResent
      : form.resendState === 'tooMany'
        ? STR.auth.mfaResendTooMany
        : form.resendState === 'error'
          ? STR.auth.mfaResendError
          : null;

  return (
    <form onSubmit={form.onVerify} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1.5">
        <h2 className="text-[15px] font-semibold text-ink">{STR.auth.mfaTitle}</h2>
        <p id="login-code-hint" className="text-sm text-ink-2">
          {STR.auth.mfaHint}
        </p>
        {form.challenge ? (
          <p className="break-all text-[13px] text-ink-3">
            {STR.auth.mfaEmailPrefix} {form.challenge.email}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="login-code">{STR.auth.mfaCodeLabel}</Label>
        <Input
          id="login-code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder={STR.auth.mfaCodePlaceholder}
          autoFocus
          aria-invalid={form.codeErrors.code ? true : undefined}
          aria-describedby={
            form.codeErrors.code ? 'login-code-hint login-code-error' : 'login-code-hint'
          }
          {...form.codeRegister('code', form.codeRules)}
        />
        {form.codeErrors.code?.message && (
          <p id="login-code-error" role="alert" className="text-sm text-miss-text">
            {form.codeErrors.code.message}
          </p>
        )}
      </div>

      {form.mfaError && (
        <p role="alert" className="text-sm text-miss-text">
          {form.mfaError}
        </p>
      )}
      {resendHint ? (
        <p role="status" className="text-[13px] text-ink-2">
          {resendHint}
        </p>
      ) : null}

      <Button type="submit" className="w-full" loading={form.isVerifying}>
        {STR.auth.mfaSubmit}
      </Button>
      <div className="flex flex-wrap justify-between gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          loading={form.resendState === 'sending'}
          onClick={() => void form.resend()}
        >
          {STR.auth.mfaResend}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={form.backToCredentials}>
          {STR.auth.mfaBack}
        </Button>
      </div>
    </form>
  );
}


function LoginBody() {
  const form = useLoginForm();
  return form.challenge ? <TwoFactorForm form={form} /> : <CredentialsForm form={form} />;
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
