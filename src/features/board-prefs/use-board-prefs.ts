import { useCallback, useMemo } from 'react';
import { useMutation } from '@tanstack/react-query';
import {
  boardPrefsToDto,
  boardSettingsToPrefs,
  DEFAULT_BOARD_PREFS,
  profileApi,
  type BoardPrefs,
  type BoardSettingsDto,
} from '@/api/profile';
import { useAuthStore } from '@/features/auth/auth-store';
import { useProfileStore } from '@/features/profile/profile-store';


export function useBoardPrefs(): {
  prefs: BoardPrefs;
  loading: boolean;
  
  canSave: boolean;
  setPrefs: (patch: Partial<BoardPrefs>) => void;
} {
  const userId = useAuthStore((s) => s.user?.id ?? null);
  const profile = useProfileStore((s) => s.profile);
  const patchBoardSettings = useProfileStore((s) => s.patchBoardSettings);
  const setProfile = useProfileStore((s) => s.setProfile);

  const prefs = useMemo(
    () => (profile ? boardSettingsToPrefs(profile.boardSettings) : DEFAULT_BOARD_PREFS),
    [profile],
  );

  const { mutate } = useMutation({
    mutationFn: (settings: BoardSettingsDto) => profileApi.updateBoardSettings(settings),
    onError: () => {
      
      void profileApi
        .get()
        .then(setProfile)
        .catch(() => undefined);
    },
  });

  const setPrefs = useCallback(
    (patch: Partial<BoardPrefs>) => {
      if (!userId || !profile) return;
      const next = { ...boardSettingsToPrefs(profile.boardSettings), ...patch };
      const dto = boardPrefsToDto(next);
      patchBoardSettings(dto);
      mutate(dto);
    },
    [userId, profile, patchBoardSettings, mutate],
  );

  return { prefs, loading: false, canSave: userId !== null && profile !== null, setPrefs };
}
