import { useMemo } from 'react';
import type { DrillKind } from '@/api/drills';
import { useProfile } from '@/features/profile/use-profile';


export function useDrillRatings(): Partial<Record<DrillKind, number>> {
  const { profile } = useProfile();

  return useMemo(() => {
    const ratings: Partial<Record<DrillKind, number>> = {};
    for (const axis of profile?.drills ?? []) {
      ratings[axis.kind] = Math.round(axis.rating);
    }
    return ratings;
  }, [profile]);
}

export interface DrillAxisStat {
  rating: number;
  games: number;
}


export function useDrillAxisStats(): Partial<Record<DrillKind, DrillAxisStat>> {
  const { profile } = useProfile();

  return useMemo(() => {
    const axes: Partial<Record<DrillKind, DrillAxisStat>> = {};
    for (const axis of profile?.drills ?? []) {
      axes[axis.kind] = { rating: Math.round(axis.rating), games: axis.games };
    }
    return axes;
  }, [profile]);
}
