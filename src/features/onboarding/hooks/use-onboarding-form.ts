import { useForm, useWatch } from 'react-hook-form';
import { useLocation } from 'wouter';
import { onboardingApi } from '@/api/onboarding';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { ROOT_SERVER_ERROR } from '@/constants';
import { RATING_MAX, RATING_MIN, type TimeBudget } from '@/features/onboarding/constants';
import { markOnboardingDone } from '@/features/onboarding/hooks/onboarding-status';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


export interface OnboardingFormValues {
  noRating: boolean;
  reportedRating: string;
  timeBudget: TimeBudget | '';
}

type RootServerError = { serverError?: { message?: string } };

function parseRating(raw: string): number | null {
  if (!raw.trim()) return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}


export function useOnboardingForm() {
  const { user } = useAuth();
  const [, navigate] = useLocation();

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<OnboardingFormValues>({
    defaultValues: {
      noRating: false,
      reportedRating: '',
      timeBudget: '',
    },
  });

  
  register('timeBudget');

  
  const noRating = useWatch({ control, name: 'noRating', defaultValue: false });
  const selectedBudget = useWatch({ control, name: 'timeBudget', defaultValue: '' });

  const serverError = (errors.root as RootServerError | undefined)?.serverError?.message;

  const onSubmit = handleSubmit(async (values) => {
    const hasErrors = validate(values);
    if (hasErrors) return;

    try {
      await onboardingApi.complete({
        reportedRating: values.noRating ? null : parseRating(values.reportedRating),
        timeBudget: values.timeBudget as TimeBudget,
      });
      if (user) {
        markOnboardingDone(user.id);
      }
      navigate(ROUTES.home);
    } catch {
      setError(ROOT_SERVER_ERROR, {
        type: 'server',
        message: STR.auth.errorGeneric,
      });
    }
  });

  function validate(values: OnboardingFormValues): boolean {
    
    clearErrors(['reportedRating', 'timeBudget']);
    let hasError = false;

    if (!values.noRating) {
      const rating = parseRating(values.reportedRating);
      if (rating === null) {
        setError('reportedRating', {
          type: 'required',
          message: STR.onboarding.errorRatingRequired,
        });
        hasError = true;
      } else if (rating < RATING_MIN || rating > RATING_MAX) {
        setError('reportedRating', {
          type: 'range',
          message: STR.onboarding.errorRatingRange,
        });
        hasError = true;
      }
    }

    if (!values.timeBudget) {
      setError('timeBudget', { type: 'required', message: STR.onboarding.errorBudget });
      hasError = true;
    }

    return hasError;
  }

  return {
    register,
    onSubmit,
    errors,
    isSubmitting,
    serverError,
    setValue,
    noRating,
    selectedBudget,
  };
}
