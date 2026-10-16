import { useCallback, useState } from 'react';
import { reviewApi } from '@/api/review';
import { STR } from '@/ui/strings';


export function useReviewStart() {
  const [starting, setStarting] = useState(false);
  
  const [error, setError] = useState<string | null>(null);

  const start = useCallback(async (): Promise<string | null> => {
    setStarting(true);
    setError(null);
    try {
      const session = await reviewApi.start();
      return session.id;
    } catch {
      setError(STR.session.startError);
      return null;
    } finally {
      setStarting(false);
    }
  }, []);

  return { start, starting, error };
}
