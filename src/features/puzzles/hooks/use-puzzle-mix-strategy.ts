import { useCallback } from 'react';
import type { PuzzleMixStrategy } from '@/api/profile';
import { useProfileStore } from '@/features/profile/hooks/profile-store';
import { useProfilePatch, type ProfileSaveState } from '@/features/profile/hooks/use-profile-patch';


export const DEFAULT_MIX_STRATEGY: PuzzleMixStrategy = 'WEAKEST';


export function usePuzzleMixStrategy(): {
  strategy: PuzzleMixStrategy;
  
  setStrategy: (strategy: PuzzleMixStrategy) => void;
  
  canSave: boolean;
  
  saveState: ProfileSaveState;
} {
  const profile = useProfileStore((s) => s.profile);
  const patchPuzzleMixStrategy = useProfileStore((s) => s.patchPuzzleMixStrategy);
  const { save, saveState } = useProfilePatch();

  const strategy = profile?.puzzleMixStrategy ?? DEFAULT_MIX_STRATEGY;

  const setStrategy = useCallback(
    (next: PuzzleMixStrategy) => {
      if (!profile) return;
      save({ puzzleMixStrategy: next }, () => patchPuzzleMixStrategy(next));
    },
    [profile, patchPuzzleMixStrategy, save],
  );

  return { strategy, setStrategy, canSave: profile !== null, saveState };
}
