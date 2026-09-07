import { useForm, useWatch } from 'react-hook-form';
import { useLocation } from 'wouter';
import { onboardingApi } from '@/api/onboarding';
import { useAuth } from '@/features/auth/use-auth';
import { ROOT_SERVER_ERROR } from '@/constants';
import {
  GOAL_CUSTOM,
  RATING_MAX,
  RATING_MIN,
  type GoalPreset,
  type RatingSource,
  type TimeBudget,
} from '@/features/onboarding/constants';
import { markOnboardingDone } from '@/features/onboarding/onboarding-status';
import { markGroupKnown } from '@/features/diagnostic/diagnostic-status';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';

export interface OnboardingFormValues {
  noRating: boolean;
  reportedRating: string;
  ratingSource: RatingSource | '';
  timeBudget: TimeBudget | '';
  goalPreset: GoalPreset | typeof GOAL_CUSTOM | '';
  goalText: string;
  targetRating: string;
  chessComNick: string;
  lichessNick: string;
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
      ratingSource: '',
      timeBudget: '',
      goalPreset: '',
      goalText: '',
      targetRating: '',
      chessComNick: '',
      lichessNick: '',
    },
  });

  
  register('ratingSource');
  register('timeBudget');
  register('goalPreset');

  
  const noRating = useWatch({ control, name: 'noRating', defaultValue: false });
  const selectedSource = useWatch({ control, name: 'ratingSource', defaultValue: '' });
  const selectedBudget = useWatch({ control, name: 'timeBudget', defaultValue: '' });
  const selectedGoal = useWatch({ control, name: 'goalPreset', defaultValue: '' });

  const serverError = (errors.root as RootServerError | undefined)?.serverError?.message;

  const onSubmit = handleSubmit(async (values) => {
    const hasErrors = validate(values);
    if (hasErrors) return;

    const ratingValue = values.noRating ? null : parseRating(values.reportedRating);
    const mainGoal =
      values.goalPreset === GOAL_CUSTOM
        ? values.goalText.trim()
        : STR.onboarding.goalPresets[values.goalPreset as GoalPreset];

    try {
      await onboardingApi.complete({
        reportedRating: ratingValue,
        ratingSource: values.noRating ? null : (values.ratingSource as RatingSource),
        chessComNick: values.chessComNick.trim() || undefined,
        lichessNick: values.lichessNick.trim() || undefined,
        timeBudget: values.timeBudget as TimeBudget,
        mainGoal,
        targetRating: parseRating(values.targetRating),
      });
      if (user) {
        markOnboardingDone(user.id);
        
        if (ratingValue !== null) markGroupKnown(user.id);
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
    
    clearErrors(['reportedRating', 'ratingSource', 'timeBudget', 'goalText']);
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
      if (!values.ratingSource) {
        setError('ratingSource', { type: 'required', message: STR.onboarding.errorSource });
        hasError = true;
      }
    }

    if (!values.timeBudget) {
      setError('timeBudget', { type: 'required', message: STR.onboarding.errorBudget });
      hasError = true;
    }

    if (!values.goalPreset || (values.goalPreset === GOAL_CUSTOM && !values.goalText.trim())) {
      setError('goalText', { type: 'required', message: STR.onboarding.errorGoal });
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
    selectedSource,
    selectedBudget,
    selectedGoal,
  };
}
