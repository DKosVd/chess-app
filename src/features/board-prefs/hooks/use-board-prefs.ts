import { useCallback, useMemo } from 'react';
import { useMutation } from '@tanstack/react-query';
import {
  boardPrefsToDto,
  boardSettingsToPrefs,
  DEFAULT_BOARD_SETTINGS,
  profileApi,
  type BoardPrefs,
  type BoardSettingsDto,
} from '@/api/profile';
import { useAuthStore } from '@/features/auth/hooks/auth-store';
import { useProfileStore } from '@/features/profile/hooks/profile-store';
import { useBoardAppearanceStore } from './appearance-store';


export function useBoardPrefs(): {
  prefs: BoardPrefs;
  loading: boolean;
  
  canSave: boolean;
  
  saveState: BoardSaveState;
  setPrefs: (patch: Partial<BoardPrefs>) => void;
} {
  const userId = useAuthStore((s) => s.user?.id ?? null);
  const profile = useProfileStore((s) => s.profile);
  const patchBoardSettings = useProfileStore((s) => s.patchBoardSettings);
  const setProfile = useProfileStore((s) => s.setProfile);
  const appearance = useBoardAppearanceStore((s) => s.appearance);
  const setAppearance = useBoardAppearanceStore((s) => s.setAppearance);

  const prefs = useMemo(
    () => boardSettingsToPrefs(profile?.boardSettings ?? DEFAULT_BOARD_SETTINGS, appearance),
    [profile, appearance],
  );

  const { mutate, isPending, isError, isSuccess } = useMutation({
    mutationFn: (settings: BoardSettingsDto) =>
      profileApi.updateProfile({ boardSettings: settings }),
    
    
    
    onSuccess: setProfile,
    onError: () => {
      
      void profileApi
        .get()
        .then(setProfile)
        .catch(() => undefined);
    },
  });

  const setPrefs = useCallback(
    (patch: Partial<BoardPrefs>) => {
      const current = boardSettingsToPrefs(
        profile?.boardSettings ?? DEFAULT_BOARD_SETTINGS,
        appearance,
      );
      const next = { ...current, ...patch };
      
      
      if (patch.appearance) {
        const { active, dots, shadow, size } = next.appearance;
        setAppearance({ active, dots, shadow, size });
      }
      if (!userId || !profile) return;
      const dto = boardPrefsToDto(next);
      patchBoardSettings(dto);
      mutate(dto);
    },
    [userId, profile, appearance, patchBoardSettings, setAppearance, mutate],
  );

  return {
    prefs,
    loading: false,
    canSave: userId !== null && profile !== null,
    
    saveState: saveState(isPending, isError, isSuccess),
    setPrefs,
  };
}


export type BoardSaveState = 'idle' | 'saving' | 'saved' | 'error';

function saveState(pending: boolean, error: boolean, success: boolean): BoardSaveState {
  if (pending) return 'saving';
  if (error) return 'error';
  if (success) return 'saved';
  return 'idle';
}
