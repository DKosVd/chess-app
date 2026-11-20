import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { authApi } from '@/api/auth';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { EMAIL_RE, HTTP_STATUS, ROOT_SERVER_ERROR } from '@/constants';
import { ApiError } from '@/lib/api';
import { STR } from '@/ui/strings';

export interface LoginFormValues {
  email: string;
  password: string;
}

interface TwoFactorFormValues {
  code: string;
}

type RootServerError = { serverError?: { message?: string } };

export type ResendState = 'idle' | 'sending' | 'sent' | 'error' | 'tooMany';


function twoFactorError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === HTTP_STATUS.TOO_MANY_REQUESTS) return STR.auth.mfaTooMany;
    if (error.status === HTTP_STATUS.UNAUTHORIZED) return STR.auth.mfaInvalid;
  }
  return STR.auth.errorGeneric;
}


export function useLoginForm() {
  const { login, verifyTwoFactor } = useAuth();
  const [challenge, setChallenge] = useState<{ id: string; email: string } | null>(null);
  const [resendState, setResendState] = useState<ResendState>('idle');

  const credentials = useForm<LoginFormValues>({
    defaultValues: { email: '', password: '' },
  });
  const codeForm = useForm<TwoFactorFormValues>({
    defaultValues: { code: '' },
  });

  const serverError = (credentials.formState.errors.root as RootServerError | undefined)
    ?.serverError?.message;
  const mfaError = (codeForm.formState.errors.root as RootServerError | undefined)?.serverError
    ?.message;

  const onSubmit = credentials.handleSubmit(async (values) => {
    try {
      const result = await login({ email: values.email.trim(), password: values.password });
      if (result.mfaRequired) {
        setChallenge({ id: result.challengeId, email: values.email.trim() });
        setResendState('idle');
        codeForm.reset({ code: '' });
      }
    } catch (err) {
      credentials.setError(ROOT_SERVER_ERROR, {
        type: 'server',
        message:
          err instanceof ApiError && err.status === HTTP_STATUS.UNAUTHORIZED
            ? STR.auth.errorInvalidCredentials
            : STR.auth.errorGeneric,
      });
    }
  });

  const onVerify = codeForm.handleSubmit(async (values) => {
    if (!challenge) return;
    try {
      await verifyTwoFactor({ challengeId: challenge.id, code: values.code });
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

  function backToCredentials() {
    setChallenge(null);
    setResendState('idle');
    codeForm.reset({ code: '' });
    codeForm.clearErrors();
  }

  const emailRules = {
    required: STR.auth.errorRequired,
    pattern: { value: EMAIL_RE, message: STR.auth.errorEmailFormat },
  } as const;

  const passwordRules = {
    required: STR.auth.errorRequired,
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
    challenge,
    codeRegister: codeForm.register,
    onVerify,
    codeErrors: codeForm.formState.errors,
    isVerifying: codeForm.formState.isSubmitting,
    mfaError,
    resend,
    resendState,
    backToCredentials,
    codeRules,
  };
}
