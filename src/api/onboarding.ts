import { request } from '@/lib/api';
import { getAccessToken } from '@/features/auth/auth-store';
import type { RatingSource, TimeBudget } from '@/features/onboarding/constants';


export interface FreeOnboardingInput {
  reportedRating: number | null;
  ratingSource: RatingSource | null;
  chessComNick?: string;
  lichessNick?: string;
  timeBudget: TimeBudget;
  mainGoal: string;
  targetRating?: number | null;
}

export const onboardingApi = {
  async complete(input: FreeOnboardingInput): Promise<void> {
    await request<void>('/onboarding/free', {
      method: 'POST',
      body: input,
      token: getAccessToken(),
    });
  },
};
