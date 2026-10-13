import { useForm } from 'react-hook-form';
import { useLocation } from 'wouter';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { EMAIL_RE, HTTP_STATUS, PASSWORD_MIN, ROOT_SERVER_ERROR } from '@/constants';
import { ApiError } from '@/lib/api';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';

export interface RegisterFormValues {
  email: string;
  password: string;
  displayName: string;
}

type RootServerError = { serverError?: { message?: string } };


export function useRegisterForm() {
  const { register: registerUser } = useAuth();
  const [, navigate] = useLocation();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    defaultValues: { email: '', password: '', displayName: '' },
  });

  const serverError = (errors.root as RootServerError | undefined)?.serverError?.message;

  const onSubmit = handleSubmit(async (values) => {
    try {
      await registerUser({
        email: values.email.trim(),
        password: values.password,
        displayName: values.displayName.trim() || undefined,
      });
      
      navigate(ROUTES.onboardingFree);
    } catch (err) {
      
      setError(ROOT_SERVER_ERROR, {
        type: 'server',
        message:
          err instanceof ApiError && err.status === HTTP_STATUS.CONFLICT
            ? STR.auth.errorEmailTaken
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
    minLength: { value: PASSWORD_MIN, message: STR.auth.errorPasswordLength },
  } as const;

  return { register, onSubmit, errors, isSubmitting, serverError, emailRules, passwordRules };
}
