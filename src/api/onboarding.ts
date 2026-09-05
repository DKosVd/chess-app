import { request, USE_MOCKS } from '@/lib/api';
import { onboardingMock } from '@/mocks/onboarding-mock';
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
    if (USE_MOCKS) {
      await onboardingMock.complete(input);
      return;
    }
    await request<void>('/onboarding/free', {
      method: 'POST',
      body: input,
      token: getAccessToken(),
    });
  },
};
