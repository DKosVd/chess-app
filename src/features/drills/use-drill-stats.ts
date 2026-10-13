import { useMemo } from 'react';
import type { DrillKind, DrillKindStats } from '@/api/drills';
import { useProfile } from '@/features/profile/hooks/use-profile';


export function useDrillStats(): Partial<Record<DrillKind, DrillKindStats>> {
  const { profile } = useProfile();

  return useMemo(() => {
    const stats: Partial<Record<DrillKind, DrillKindStats>> = {};
    for (const item of profile?.drills ?? []) stats[item.kind] = item;
    return stats;
  }, [profile]);
}
