import { useMemo } from 'react';
import type { DrillKind, DrillKindStats } from '@/api/drills';
import { DRILL_KINDS } from '@/features/drills/constants';
import { useProfileStore } from '@/features/profile/hooks/profile-store';
import { useProfile } from '@/features/profile/hooks/use-profile';

export interface ModeAccuracy {
  kind: DrillKind;
  attempted: number;
  correct: number;
  percentCorrect: number;
}

export interface ModeAccuracyAndPuzzle {
  
  retry: () => void;
  
  modes: ModeAccuracy[];
  
  puzzle: { rating: number; games: number } | null;
}


export function useModeAccuracy(): ModeAccuracyAndPuzzle {
  const { profile } = useProfile();
  const retry = useProfileStore((state) => state.loadProfile);

  return useMemo(() => {
    const byKind = new Map<DrillKind, DrillKindStats>(
      (profile?.drills ?? []).map((stats) => [stats.kind, stats]),
    );
    const modes = DRILL_KINDS.flatMap((kind) => {
      const stats = byKind.get(kind);
      if (!stats) return [];
      const { attempted, correct, percentCorrect } = stats;
      return [{ kind, attempted, correct, percentCorrect }];
    });
    const puzzle = profile
      ? { rating: Math.round(profile.puzzles.rating), games: profile.puzzles.games }
      : null;
    return { modes, puzzle, retry };
  }, [profile, retry]);
}
