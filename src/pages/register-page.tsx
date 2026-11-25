import { Link } from 'wouter';
import { useRegisterForm } from '@/features/auth/hooks/use-register-form';
import { EmailCodeForm } from '@/features/auth/components/email-code-form';
import { PasswordField } from '@/features/auth/components/password-field';
import { usePasswordReveal } from '@/features/auth/hooks/use-password-reveal';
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

type RegisterState = ReturnType<typeof useRegisterForm>;


function CredentialsForm({ form }: { form: RegisterState }) {
  const reveal = usePasswordReveal();

  return (
    <form onSubmit={form.onSubmit} className="flex flex-col gap-4" noValidate>
      
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="register-name">{STR.auth.displayNameLabel}</Label>
        <Input
          id="register-name"
          type="text"
          autoComplete="name"
          aria-describedby="register-name-hint"
          {...form.register('displayName')}
        />
        <p id="register-name-hint" className="text-[15px] text-ink-3">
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
          aria-invalid={form.errors.email ? true : undefined}
          aria-describedby={form.errors.email ? 'register-email-error' : undefined}
          {...form.register('email', form.emailRules)}
        />
        {form.errors.email?.message && (
          <p id="register-email-error" role="alert" className="text-sm text-miss-text">
            {form.errors.email.message}
          </p>
        )}
      </div>

      <PasswordField
        id="register-password"
        label={STR.auth.passwordLabel}
        hint={STR.auth.passwordRule}
        autoComplete="new-password"
        error={form.errors.password?.message}
        registration={form.register('password', form.passwordRules)}
        reveal={reveal}
      />

      <div className="flex flex-col gap-2">
        <label className="flex items-start gap-2 text-[15px] text-ink-2">
          <input
            type="checkbox"
            className="mt-0.5 size-4 shrink-0 accent-accent"
            aria-invalid={form.errors.personalDataConsent ? true : undefined}
            aria-describedby={
              form.errors.personalDataConsent ? 'register-consent-error' : undefined
            }
            {...form.register('personalDataConsent', form.consentRules)}
          />
          <span>{STR.auth.personalDataConsentLabel}</span>
        </label>
        {form.errors.personalDataConsent?.message && (
          <p id="register-consent-error" role="alert" className="text-sm text-miss-text">
            {form.errors.personalDataConsent.message}
          </p>
        )}
        <label className="flex items-start gap-2 text-[15px] text-ink-2">
          <input
            type="checkbox"
            className="mt-0.5 size-4 shrink-0 accent-accent"
            {...form.register('advertisingConsent')}
          />
          <span>{STR.auth.advertisingConsentLabel}</span>
        </label>
      </div>

      {form.serverError && (
        <p role="alert" className="text-sm text-miss-text">
          {form.serverError}
        </p>
      )}

      <Button type="submit" className="w-full" loading={form.isSubmitting}>
        {STR.auth.registerSubmit}
      </Button>
    </form>
  );
}


function RegisterCodeForm({ form }: { form: RegisterState }) {
  return (
    <EmailCodeForm
      title={STR.auth.registerCodeTitle}
      hint={STR.auth.registerCodeHint}
      idPrefix="register"
      email={form.challenge?.email ?? null}
      register={form.codeRegister}
      rules={form.codeRules}
      errors={form.codeErrors}
      error={form.mfaError}
      resendState={form.resendState}
      isVerifying={form.isVerifying}
      onSubmit={form.onVerify}
      onResend={() => void form.resend()}
    />
  );
}


function RegisterBody() {
  const form = useRegisterForm();
  return form.challenge ? <RegisterCodeForm form={form} /> : <CredentialsForm form={form} />;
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
