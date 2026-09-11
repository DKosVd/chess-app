import { useMutation } from '@tanstack/react-query';
import { drillsApi, type DrillAttemptBody } from '@/api/drills';


export function useDrillAttempt() {
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: DrillAttemptBody }) =>
      drillsApi.attempt(id, body),
  });
}
