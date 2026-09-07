import { useCallback, useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { BoardPrefs, Profile } from '@/api/profile';
import { useAuthStore } from '@/features/auth/auth-store';
import { useProfile } from '@/features/profile/use-profile';
import { profileKeys } from '@/features/profile/queries';
import { DEFAULT_BOARD_PREFS } from './constants';
import {
  hasCustomBoardPrefsCache,
  readBoardPrefsCache,
  writeBoardPrefsCache,
} from './board-prefs-cache';


export function useBoardPrefs(): {
  prefs: BoardPrefs;
  loading: boolean;
  setPrefs: (patch: Partial<BoardPrefs>) => void;
} {
  const userId = useAuthStore((s) => s.user?.id);
  const queryClient = useQueryClient();
  const { profile, isLoading, updateSettings } = useProfile();

  const prefs: BoardPrefs = profile?.settings.boardPrefs ?? DEFAULT_BOARD_PREFS;

  
  const seededRef = useRef<string | null>(null);
  useEffect(() => {
    if (!userId || isLoading || !profile || seededRef.current === userId) return;
    const cached = readBoardPrefsCache(userId);
    if (!cached || !hasCustomBoardPrefsCache(userId)) return;
    seededRef.current = userId;
    updateSettings.mutate({ boardPrefs: cached });
  }, [userId, isLoading, profile, updateSettings]);

  const setPrefs = useCallback(
    (patch: Partial<BoardPrefs>) => {
      const current: BoardPrefs = profile?.settings.boardPrefs ?? DEFAULT_BOARD_PREFS;
      const next = { ...current, ...patch };
      if (userId) writeBoardPrefsCache(userId, next);
      if (!userId) return;

      
      queryClient.setQueryData<Profile>(profileKeys.detail(userId), (old) =>
        old ? { ...old, settings: { ...old.settings, boardPrefs: next } } : old,
      );
      updateSettings.mutate({ boardPrefs: next });
    },
    [userId, profile, queryClient, updateSettings],
  );

  return { prefs, loading: isLoading, setPrefs };
}
