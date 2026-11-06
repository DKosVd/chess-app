import { useCallback, useMemo } from 'react';
import {
  boardPrefsToDto,
  boardSettingsToPrefs,
  DEFAULT_BOARD_SETTINGS,
  type BoardPrefs,
} from '@/api/profile';
import { useAuthStore } from '@/features/auth/hooks/auth-store';
import { useProfileStore } from '@/features/profile/hooks/profile-store';
import { useProfilePatch, type ProfileSaveState } from '@/features/profile/hooks/use-profile-patch';
import { useBoardAppearanceStore } from './appearance-store';


export function useBoardPrefs(): {
  prefs: BoardPrefs;
  loading: boolean;
  
  canSave: boolean;
  
  saveState: ProfileSaveState;
  setPrefs: (patch: Partial<BoardPrefs>) => void;
} {
  const userId = useAuthStore((s) => s.user?.id ?? null);
  const profile = useProfileStore((s) => s.profile);
  const patchBoardSettings = useProfileStore((s) => s.patchBoardSettings);
  const appearance = useBoardAppearanceStore((s) => s.appearance);
  const setAppearance = useBoardAppearanceStore((s) => s.setAppearance);

  const prefs = useMemo(
    () => boardSettingsToPrefs(profile?.boardSettings ?? DEFAULT_BOARD_SETTINGS, appearance),
    [profile, appearance],
  );

  const { save, saveState } = useProfilePatch();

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
      
      
      const dto = {
        ...boardPrefsToDto(next),
        pieceSetId: profile.boardSettings.pieceSetId ?? null,
        boardThemeId: profile.boardSettings.boardThemeId ?? null,
      };
      save({ boardSettings: dto }, () => patchBoardSettings(dto));
    },
    [userId, profile, appearance, patchBoardSettings, setAppearance, save],
  );

  return {
    prefs,
    loading: false,
    canSave: userId !== null && profile !== null,
    
    saveState,
    setPrefs,
  };
}
