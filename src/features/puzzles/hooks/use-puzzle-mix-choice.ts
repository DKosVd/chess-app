import { useCallback } from 'react';
import type { PuzzleMixStrategy } from '@/api/profile';
import { useProfileStore } from '@/features/profile/hooks/profile-store';
import { useProfilePatch } from '@/features/profile/hooks/use-profile-patch';


export const DEFAULT_MIX_STRATEGY: PuzzleMixStrategy = 'WEAKEST';


export function usePuzzleMixChoice(): {
  
  choose: (strategy: PuzzleMixStrategy) => Promise<boolean>;
  
  saving: boolean;
  
  failed: boolean;
} {
  const profile = useProfileStore((s) => s.profile);
  const patchPuzzleMixStrategy = useProfileStore((s) => s.patchPuzzleMixStrategy);
  const { save, saveState } = useProfilePatch();

  const choose = useCallback(
    (strategy: PuzzleMixStrategy): Promise<boolean> => {
      
      if ((profile?.puzzleMixStrategy ?? DEFAULT_MIX_STRATEGY) === strategy) {
        return Promise.resolve(true);
      }
      return save({ puzzleMixStrategy: strategy }, () => patchPuzzleMixStrategy(strategy));
    },
    [profile, patchPuzzleMixStrategy, save],
  );

  return { choose, saving: saveState === 'saving', failed: saveState === 'error' };
}
