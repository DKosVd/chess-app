import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { authApi } from '@/api/auth';
import { EMAIL_RE } from '@/constants';
import { STR } from '@/ui/strings';

interface ForgotPasswordValues {
  email: string;
}


export function useForgotPasswordForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({ defaultValues: { email: '' } });
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      await authApi.forgotPassword({ email: values.email.trim() });
      setSent(true);
    } catch {
      setServerError(STR.auth.forgotError);
    }
  });

  const emailRules = {
    required: STR.auth.errorRequired,
    pattern: { value: EMAIL_RE, message: STR.auth.errorEmailFormat },
  } as const;

  return { register, onSubmit, errors, isSubmitting, sent, serverError, emailRules };
}
