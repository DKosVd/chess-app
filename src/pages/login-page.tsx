import { Link } from 'wouter';
import { useLoginForm } from '@/features/auth/hooks/use-login-form';
import { AuthCard } from '@/features/auth/components/auth-card';
import { EmailCodeForm } from '@/features/auth/components/email-code-form';
import { PasswordField } from '@/features/auth/components/password-field';
import { usePasswordReveal } from '@/features/auth/hooks/use-password-reveal';
import { AUTH_ACTION, AUTH_QUIET_LINK, AUTH_SWITCH_LINK } from '@/features/auth/constants';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { IS_MOCKS } from '@/constants';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


function LoginFooter() {
  return (
    <p className="mt-5 text-center">
      <Link href={ROUTES.register} className={AUTH_SWITCH_LINK}>
        {STR.auth.toRegister}
      </Link>
    </p>
  );
}

type LoginState = ReturnType<typeof useLoginForm>;


function CredentialsForm({ form }: { form: LoginState }) {
  const reveal = usePasswordReveal();

  return (
    <form onSubmit={form.onSubmit} className="flex flex-col gap-5" noValidate>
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
          <p id="login-email-error" role="alert" className="text-[13px] text-miss-text">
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
        <Link href={ROUTES.forgotPassword} className={AUTH_QUIET_LINK}>
          {STR.auth.forgotPassword}
        </Link>
      </p>

      {form.serverError && (
        <p role="alert" className="text-[13px] text-miss-text">
          {form.serverError}
        </p>
      )}

      <Button type="submit" className={AUTH_ACTION} loading={form.isSubmitting}>
        {STR.auth.loginSubmit}
      </Button>
    </form>
  );
}


function TwoFactorForm({ form }: { form: LoginState }) {
  return (
    <EmailCodeForm
      title={STR.auth.mfaTitle}
      hint={STR.auth.mfaHint}
      idPrefix="login"
      email={form.challenge?.email ?? null}
      register={form.codeRegister}
      rules={form.codeRules}
      errors={form.codeErrors}
      error={form.mfaError}
      resendState={form.resendState}
      isVerifying={form.isVerifying}
      onSubmit={form.onVerify}
      onResend={() => void form.resend()}
      back={{ label: STR.auth.mfaBack, onClick: form.backToCredentials }}
    />
  );
}


function LoginBody() {
  const form = useLoginForm();
  return form.challenge ? <TwoFactorForm form={form} /> : <CredentialsForm form={form} />;
}


export function LoginPage() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <AuthCard title={STR.auth.loginTitle} hint={STR.auth.loginHint}>
        <LoginBody />
        <LoginFooter />
      </AuthCard>
      
      {IS_MOCKS ? (
        <p className="max-w-[470px] rounded-full bg-bg/70 px-4 py-2 text-center text-[13px] text-ink-2">
          {STR.auth.demoHint}
        </p>
      ) : null}
    </div>
  );
}
