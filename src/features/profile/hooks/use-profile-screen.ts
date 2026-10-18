import { useMemo } from 'react';
import type { Tier } from '@/api/auth';
import { useProgress } from '@/features/progress/hooks/use-progress';
import { accountLabel } from '@/features/profile/utils/account-label';
import { useProfile } from './use-profile';


export interface ProfileScreen {
  
  name: string;
  
  email: string;
  
  tier: Tier | null;
  
  rating: number | null;
  ratedPositions: number | null;
  
  group: string | null;
  
  isLoading: boolean;
}


function roundedOrNull(value: number | null | undefined): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? Math.round(value) : null;
}


export function useProfileScreen(): ProfileScreen {
  const { user, profile } = useProfile();
  
  
  const progress = useProgress(user?.id);

  return useMemo(
    () => ({
      ...accountLabel(user),
      tier: profile?.tier ?? null,
      rating: roundedOrNull(progress.data?.trainingRating),
      ratedPositions: roundedOrNull(profile?.ratedPositionsCount),
      group: profile?.groupCode ?? null,
      isLoading: profile === null,
    }),
    [profile, progress.data, user],
  );
}
