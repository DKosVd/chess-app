import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation, useSearch } from 'wouter';
import { authApi } from '@/api/auth';
import { useAuth } from '@/features/auth/hooks/use-auth';
import {
  twoFactorError,
  type CodeFormValues,
  type ResendState,
} from '@/features/auth/utils/two-factor';
import { EMAIL_RE, HTTP_STATUS, PASSWORD_MIN, ROOT_SERVER_ERROR } from '@/constants';
import { ApiError } from '@/lib/api';
import { ROUTES } from '@/routes';
import { LEGAL } from '@/ui/legal';
import { STR } from '@/ui/strings';

export interface RegisterFormValues {
  email: string;
  password: string;
  displayName: string;
  personalDataConsent: boolean;
  advertisingConsent: boolean;
  promotionConsent: boolean;
}


function referralCodeOf(search: string): string | undefined {
  const code = new URLSearchParams(search).get('ref')?.trim();
  return code ? code : undefined;
}

type RootServerError = { serverError?: { message?: string } };


export function useRegisterForm() {
  const { register: registerUser, verifyTwoFactor } = useAuth();
  const [, navigate] = useLocation();
  const search = useSearch();
  const [challenge, setChallenge] = useState<{ id: string; email: string } | null>(null);
  const [resendState, setResendState] = useState<ResendState>('idle');

  const credentials = useForm<RegisterFormValues>({
    defaultValues: {
      email: '',
      password: '',
      displayName: '',
      personalDataConsent: false,
      advertisingConsent: false,
      promotionConsent: false,
    },
  });
  const codeForm = useForm<CodeFormValues>({ defaultValues: { code: '' } });

  const serverError = (credentials.formState.errors.root as RootServerError | undefined)
    ?.serverError?.message;
  const mfaError = (codeForm.formState.errors.root as RootServerError | undefined)?.serverError
    ?.message;

  const onSubmit = credentials.handleSubmit(async (values) => {
    try {
      const result = await registerUser({
        email: values.email.trim(),
        password: values.password,
        displayName: values.displayName.trim() || undefined,
        referralCode: referralCodeOf(search),
        personalDataConsent: values.personalDataConsent,
        advertisingConsent: values.advertisingConsent,
        promotionConsent: values.promotionConsent,
        
        consentRevision: LEGAL.revision,
      });
      if (result.mfaRequired) {
        setChallenge({ id: result.challengeId, email: values.email.trim() });
        setResendState('idle');
        codeForm.reset({ code: '' });
        return;
      }
      
      navigate(ROUTES.onboardingFree);
    } catch (err) {
      
      credentials.setError(ROOT_SERVER_ERROR, {
        type: 'server',
        message:
          err instanceof ApiError && err.status === HTTP_STATUS.CONFLICT
            ? STR.auth.errorEmailTaken
            : STR.auth.errorGeneric,
      });
    }
  });

  const onVerify = codeForm.handleSubmit(async (values) => {
    if (!challenge) return;
    try {
      await verifyTwoFactor({ challengeId: challenge.id, code: values.code });
      navigate(ROUTES.onboardingFree);
    } catch (err) {
      codeForm.setError(ROOT_SERVER_ERROR, { type: 'server', message: twoFactorError(err) });
    }
  });

  async function resend() {
    if (!challenge) return;
    setResendState('sending');
    try {
      await authApi.resendTwoFactor({ challengeId: challenge.id });
      setResendState('sent');
    } catch (err) {
      setResendState(
        err instanceof ApiError && err.status === HTTP_STATUS.TOO_MANY_REQUESTS
          ? 'tooMany'
          : 'error',
      );
    }
  }

  const emailRules = {
    required: STR.auth.errorRequired,
    pattern: { value: EMAIL_RE, message: STR.auth.errorEmailFormat },
  } as const;

  const passwordRules = {
    required: STR.auth.errorRequired,
    minLength: { value: PASSWORD_MIN, message: STR.auth.errorPasswordLength },
  } as const;

  const consentRules = {
    required: STR.auth.errorConsent,
  } as const;

  const codeRules = {
    required: STR.auth.mfaCodeError,
    pattern: { value: /^\d{6}$/u, message: STR.auth.mfaCodeError },
  } as const;

  return {
    register: credentials.register,
    onSubmit,
    errors: credentials.formState.errors,
    isSubmitting: credentials.formState.isSubmitting,
    serverError,
    emailRules,
    passwordRules,
    consentRules,
    challenge,
    codeRegister: codeForm.register,
    onVerify,
    codeErrors: codeForm.formState.errors,
    isVerifying: codeForm.formState.isSubmitting,
    mfaError,
    resend,
    resendState,
    codeRules,
  };
}
