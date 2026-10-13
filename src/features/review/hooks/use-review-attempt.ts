import { useMutation, useQueryClient } from '@tanstack/react-query';
import { reviewApi } from '@/api/review';
import type { SolvedAttempt } from '@/features/session/utils/position-solver';
import { reviewKeys } from '@/features/review/api/queries';
import { progressKeys } from '@/features/progress/api/queries';


export function useReviewAttempt(userId: string | undefined, positionId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (attempt: SolvedAttempt) => reviewApi.attempt({ positionId, ...attempt }),
    onSuccess: () => {
      if (!userId) return;
      void queryClient.invalidateQueries({ queryKey: reviewKeys.byUser(userId) });
      void queryClient.invalidateQueries({ queryKey: progressKeys.detail(userId) });
    },
  });

  return {
    submit: mutation.mutate,
    isPending: mutation.isPending,
    isError: mutation.isError,
    error: mutation.error,
    isSuccess: mutation.isSuccess,
  };
}
