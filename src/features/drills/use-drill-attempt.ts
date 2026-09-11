import { useMutation } from '@tanstack/react-query';
import { drillsApi, type DrillAttemptBody } from '@/api/drills';
import type { DrillAnswer } from './use-drill-solver';


export function drillAttemptBody(answer: DrillAnswer): DrillAttemptBody {
  return answer.score === undefined ? { correct: answer.correct } : { score: answer.score };
}


export function useDrillAttempt() {
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: DrillAttemptBody }) =>
      drillsApi.attempt(id, body),
  });
}
