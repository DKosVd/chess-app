import { request } from '@/lib/api';
import type { TimeBudget } from '@/features/onboarding/constants';


export interface FreeOnboardingInput {
  reportedRating: number | null;
  timeBudget: TimeBudget;
}

export const onboardingApi = {
  async complete(input: FreeOnboardingInput): Promise<void> {
    await request<void>('/onboarding/free', {
      method: 'POST',
      body: input,
    });
  },
};
