import { useMutation } from '@tanstack/react-query';
import { drillsApi, type DrillAttemptBody, type DrillKind } from '@/api/drills';
import { useProfileStore } from '@/features/profile/hooks/profile-store';
import type { DrillAnswer } from './use-drill-solver';


export function drillAttemptBody(answer: DrillAnswer): DrillAttemptBody {
  return answer.score === undefined ? { correct: answer.correct } : { score: answer.score };
}


export function useDrillAttempt(kind: DrillKind) {
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: DrillAttemptBody }) =>
      drillsApi.attempt(id, body),
    onSuccess: (data) => {
      if (!data.applied) return;
      useProfileStore.getState().patchDrillStats(kind, {
        attempted: data.attempted,
        correct: data.correct,
        percentCorrect: data.percentCorrect,
      });
    },
  });
}
