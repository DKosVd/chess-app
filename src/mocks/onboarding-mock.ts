import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import type { FreeOnboardingInput } from '@/api/onboarding';


export const onboardingMock = {
  async complete(input: FreeOnboardingInput): Promise<void> {
    if (!input.timeBudget || !input.mainGoal?.trim()) {
      throw new ApiError('timeBudget and mainGoal are required', HTTP_STATUS.BAD_REQUEST);
    }
    return undefined;
  },
};
