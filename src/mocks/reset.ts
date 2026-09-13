import { resetAuthState } from './handlers/auth';
import { resetBillingState } from './state/billing';
import { resetChallengeState } from './state/challenge';
import { resetDrillState } from './state/drills';
import { resetProgressState } from './state/progress';
import { resetRatingState } from './state/rating';
import { resetReviewState } from './state/review';
import { resetSessionState } from './state/sessions';


export function resetMockState(): void {
  resetAuthState();
  resetBillingState();
  resetChallengeState();
  resetDrillState();
  resetProgressState();
  resetRatingState();
  resetReviewState();
  resetSessionState();
}
