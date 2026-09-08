import { useCallback, useEffect } from 'react';
import type { BoardPrefs } from '@/api/profile';
import { useAuthStore } from '@/features/auth/auth-store';
import { useBoardPrefsStore } from './board-prefs-store';


export function useBoardPrefs(): {
  prefs: BoardPrefs;
  loading: boolean;
  setPrefs: (patch: Partial<BoardPrefs>) => void;
} {
  const userId = useAuthStore((s) => s.user?.id ?? null);
  const prefs = useBoardPrefsStore((s) => s.prefs);
  const init = useBoardPrefsStore((s) => s.init);
  const patch = useBoardPrefsStore((s) => s.patch);
  const clear = useBoardPrefsStore((s) => s.clear);

  
  useEffect(() => {
    if (userId) init(userId);
    else clear();
  }, [userId, init, clear]);

  const setPrefs = useCallback(
    (p: Partial<BoardPrefs>) => {
      if (userId) patch(userId, p);
    },
    [userId, patch],
  );

  return { prefs, loading: false, setPrefs };
}
