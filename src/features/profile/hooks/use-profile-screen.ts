import { useMemo } from 'react';
import type { Tier } from '@/api/auth';
import { accountLabel } from '@/features/profile/utils/account-label';
import { useProfile } from './use-profile';


export interface ProfileScreen {
  
  name: string;
  
  email: string;
  
  tier: Tier | null;
  
  rating: number | null;
  deviation: number | null;
  ratedPositions: number | null;
  
  group: string | null;
  
  isLoading: boolean;
}


function roundedOrNull(value: number | null | undefined): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? Math.round(value) : null;
}


export function useProfileScreen(): ProfileScreen {
  const { user, profile } = useProfile();

  return useMemo(
    () => ({
      ...accountLabel(user),
      tier: profile?.tier ?? null,
      rating: roundedOrNull(profile?.trainingRating),
      deviation: roundedOrNull(profile?.ratingDeviation),
      ratedPositions: roundedOrNull(profile?.ratedPositionsCount),
      group: profile?.groupCode ?? null,
      isLoading: profile === null,
    }),
    [profile, user],
  );
}
