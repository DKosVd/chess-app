import { useCallback, useEffect } from 'react';
import { boardSettingsToPrefs, type BoardPrefs } from '@/api/profile';
import { useAuthStore } from '@/features/auth/auth-store';
import { useProfileStore } from '@/features/profile/profile-store';
import { useBoardPrefsStore } from './board-prefs-store';


export function useBoardPrefs(): {
  prefs: BoardPrefs;
  loading: boolean;
  setPrefs: (patch: Partial<BoardPrefs>) => void;
} {
  const userId = useAuthStore((s) => s.user?.id ?? null);
  const profile = useProfileStore((s) => s.profile);
  const prefs = useBoardPrefsStore((s) => s.prefs);
  const init = useBoardPrefsStore((s) => s.init);
  const applyServer = useBoardPrefsStore((s) => s.applyServer);
  const patch = useBoardPrefsStore((s) => s.patch);
  const clear = useBoardPrefsStore((s) => s.clear);

  
  useEffect(() => {
    if (userId) init(userId);
    else clear();
  }, [userId, init, clear]);

  
  useEffect(() => {
    if (userId && profile) {
      applyServer(userId, boardSettingsToPrefs(profile.boardSettings));
    }
  }, [userId, profile, applyServer]);

  const setPrefs = useCallback(
    (p: Partial<BoardPrefs>) => {
      if (userId) patch(userId, p);
    },
    [userId, patch],
  );

  return { prefs, loading: false, setPrefs };
}
