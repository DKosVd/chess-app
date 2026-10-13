import { useForm } from 'react-hook-form';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { EMAIL_RE, HTTP_STATUS, ROOT_SERVER_ERROR } from '@/constants';
import { ApiError } from '@/lib/api';
import { STR } from '@/ui/strings';

export interface LoginFormValues {
  email: string;
  password: string;
}

type RootServerError = { serverError?: { message?: string } };


export function useLoginForm() {
  const { login } = useAuth();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    defaultValues: { email: '', password: '' },
  });

  const serverError = (errors.root as RootServerError | undefined)?.serverError?.message;

  const onSubmit = handleSubmit(async (values) => {
    try {
      await login({ email: values.email.trim(), password: values.password });
    } catch (err) {
      setError(ROOT_SERVER_ERROR, {
        type: 'server',
        message:
          err instanceof ApiError && err.status === HTTP_STATUS.UNAUTHORIZED
            ? STR.auth.errorInvalidCredentials
            : STR.auth.errorGeneric,
      });
    }
  });

  const emailRules = {
    required: STR.auth.errorRequired,
    pattern: { value: EMAIL_RE, message: STR.auth.errorEmailFormat },
  } as const;

  const passwordRules = {
    required: STR.auth.errorRequired,
  } as const;

  return { register, onSubmit, errors, isSubmitting, serverError, emailRules, passwordRules };
}
