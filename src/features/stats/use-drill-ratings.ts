import { useMemo } from 'react';
import type { DrillKindRating } from '@/api/drills';
import { DRILL_KINDS } from '@/features/drills/constants';
import { useProfile } from '@/features/profile/use-profile';

export interface DrillModeRating {
  kind: DrillKindRating['kind'];
  rating: number;
  games: number;
}

export interface DrillAndPuzzleRatings {
  
  modes: DrillModeRating[];
  puzzle: { rating: number; games: number } | null;
}


export function useDrillAndPuzzleRatings(): DrillAndPuzzleRatings {
  const { profile } = useProfile();

  return useMemo(() => {
    const axes = new Map((profile?.drills ?? []).map((axis) => [axis.kind, axis]));
    const modes = DRILL_KINDS.flatMap((kind) => {
      const axis = axes.get(kind);
      return axis ? [{ kind, rating: Math.round(axis.rating), games: axis.games }] : [];
    });
    const puzzle = profile
      ? { rating: Math.round(profile.puzzles.rating), games: profile.puzzles.games }
      : null;
    return { modes, puzzle };
  }, [profile]);
}
