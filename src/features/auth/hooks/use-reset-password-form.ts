import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useSearch } from 'wouter';
import { authApi } from '@/api/auth';
import { HTTP_STATUS, PASSWORD_MIN } from '@/constants';
import { ApiError } from '@/lib/api';
import { STR } from '@/ui/strings';

interface ResetPasswordValues {
  password: string;
  confirm: string;
}


export function useResetPasswordForm() {
  const search = useSearch();
  const token = new URLSearchParams(search).get('token')?.trim() ?? '';
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({ defaultValues: { password: '', confirm: '' } });

  const onSubmit = handleSubmit(async (values) => {
    if (!token) {
      setServerError(STR.auth.resetMissingToken);
      return;
    }
    setServerError(null);
    try {
      await authApi.resetPassword({ token, newPassword: values.password });
      setDone(true);
    } catch (err) {
      setServerError(
        err instanceof ApiError && err.status === HTTP_STATUS.UNAUTHORIZED
          ? STR.auth.resetInvalid
          : STR.auth.resetError,
      );
    }
  });

  const passwordRules = {
    required: STR.auth.errorRequired,
    minLength: { value: PASSWORD_MIN, message: STR.auth.errorPasswordLength },
  } as const;

  const confirmRules = {
    required: STR.auth.errorRequired,
    validate: (value: string) => value === getValues('password') || STR.auth.resetMismatch,
  } as const;

  return {
    register,
    onSubmit,
    errors,
    isSubmitting,
    done,
    serverError,
    token,
    passwordRules,
    confirmRules,
  };
}
