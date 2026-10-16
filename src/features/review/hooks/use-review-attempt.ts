import { useCallback, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { reviewApi } from '@/api/review';
import { sessionApi } from '@/api/session';
import type { SolvedAttempt } from '@/features/session/utils/position-solver';
import { reviewKeys } from '@/features/review/api/queries';
import { progressKeys } from '@/features/progress/api/queries';


export function useReviewAttempt(userId: string | undefined, positionId: string) {
  const queryClient = useQueryClient();
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  
  const lastAttemptRef = useRef<SolvedAttempt | null>(null);
  
  const inflightRef = useRef(false);

  const submit = useCallback(
    async (attempt: SolvedAttempt) => {
      if (inflightRef.current) return;
      inflightRef.current = true;
      lastAttemptRef.current = attempt;
      setSending(true);
      setFailed(false);
      try {
        
        await reviewApi.attempt({ positionId, ...attempt });
        
        const session = await sessionApi.start('REVIEW', [positionId]);
        await sessionApi.complete(session.id, [{ positionId, ...attempt }]);
        
        
        if (userId) {
          void queryClient.invalidateQueries({ queryKey: reviewKeys.byUser(userId) });
          void queryClient.invalidateQueries({ queryKey: progressKeys.detail(userId) });
        }
      } catch {
        setFailed(true);
      } finally {
        inflightRef.current = false;
        setSending(false);
      }
    },
    [positionId, userId, queryClient],
  );

  const retry = useCallback(() => {
    const attempt = lastAttemptRef.current;
    if (attempt) void submit(attempt);
  }, [submit]);

  return {
    
    submit: (attempt: SolvedAttempt) => void submit(attempt),
    
    retry,
    sending,
    failed,
  };
}
