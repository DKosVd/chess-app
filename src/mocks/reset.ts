import { resetAuthState } from './handlers/auth';
import { resetBillingState } from './state/billing';
import { resetChallengeState } from './state/challenge';
import { resetDrillState } from './state/drills';
import { resetPlanState } from './state/plan';
import { resetProgressState } from './state/progress';
import { resetRatingState } from './state/rating';
import { resetReviewState } from './state/review';
import { resetSessionState } from './state/sessions';


export function resetMockState(): void {
  resetAuthState();
  resetBillingState();
  resetChallengeState();
  resetDrillState();
  resetPlanState();
  resetProgressState();
  resetRatingState();
  resetReviewState();
  resetSessionState();
}
