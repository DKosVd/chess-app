import { ApiError } from '@/lib/api';
import type { FreeOnboardingInput } from '@/api/onboarding';


export const onboardingMock = {
  async complete(input: FreeOnboardingInput): Promise<void> {
    if (!input.timeBudget || !input.mainGoal?.trim()) {
      throw new ApiError('timeBudget and mainGoal are required', 400);
    }
    return undefined;
  },
};
