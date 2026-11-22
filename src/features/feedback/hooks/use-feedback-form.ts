import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { feedbackApi, type FeedbackStatus, type FeedbackType } from '@/api/feedback';
import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import { STR } from '@/ui/strings';

interface FeedbackValues {
  type: FeedbackType;
  message: string;
  contact: string;
}


export function useFeedbackForm() {
  const [status, setStatus] = useState<FeedbackStatus | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FeedbackValues>({
    defaultValues: { type: 'SUGGESTION', message: '', contact: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      const result = await feedbackApi.create({
        type: values.type,
        message: values.message.trim(),
        contact: values.contact.trim() || null,
      });
      setStatus(result.status);
      reset({ type: values.type, message: '', contact: values.contact });
    } catch (err) {
      setServerError(
        err instanceof ApiError && err.status === HTTP_STATUS.TOO_MANY_REQUESTS
          ? STR.feedback.tooMany
          : STR.feedback.error,
      );
    }
  });

  const messageRules = {
    required: STR.feedback.errorMessage,
    minLength: { value: 3, message: STR.feedback.errorMessage },
    maxLength: { value: 3500, message: STR.feedback.errorMessage },
  } as const;

  return {
    register,
    handleSubmit,
    onSubmit,
    errors,
    isSubmitting,
    status,
    serverError,
    messageRules,
    type: watch('type'),
    setType: (type: FeedbackType) => setValue('type', type),
  };
}
