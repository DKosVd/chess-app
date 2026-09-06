import { useCallback, useEffect } from 'react';
import { useAuthStore } from '@/features/auth/auth-store';
import {
  DEFAULT_BOARD_PREFS,
  type BoardPrefs,
} from './constants';
import {
  readBoardPrefsLocal,
  useBoardPrefsStore,
  writeBoardPrefsLocal,
} from './board-prefs-store';


export function useBoardPrefs(): { prefs: BoardPrefs; setPrefs: (patch: Partial<BoardPrefs>) => void } {
  const userId = useAuthStore((s) => s.user?.id);
  const prefs = useBoardPrefsStore((s) => s.prefs);

  
  useEffect(() => {
    if (!userId) return;
    const local = readBoardPrefsLocal(userId);
    useBoardPrefsStore.setState({ prefs: local ?? DEFAULT_BOARD_PREFS });
  }, [userId]);

  const setPrefs = useCallback(
    (patch: Partial<BoardPrefs>) => {
      useBoardPrefsStore.setState((state) => {
        const next = { ...state.prefs, ...patch };
        if (userId) writeBoardPrefsLocal(userId, next);
        return { prefs: next };
      });
    },
    [userId],
  );

  return { prefs, setPrefs };
}
