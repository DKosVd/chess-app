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


export function useProfileScreen(): ProfileScreen {
  const { user, profile } = useProfile();

  return useMemo(
    () => ({
      ...accountLabel(user),
      tier: profile?.tier ?? null,
      rating: profile ? Math.round(profile.trainingRating) : null,
      deviation: profile ? Math.round(profile.ratingDeviation) : null,
      ratedPositions: profile?.ratedPositionsCount ?? null,
      group: profile?.groupCode ?? null,
      isLoading: profile === null,
    }),
    [profile, user],
  );
}
