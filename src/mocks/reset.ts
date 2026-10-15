import { resetAuthState } from './handlers/auth';
import { resetBillingState } from './state/billing';
import { resetChallengeState } from './state/challenge';
import { resetCourseReviewState } from './state/course-review';
import { resetDrillState } from './state/drills';
import { resetPlanState } from './state/plan';
import { resetProgressState } from './state/progress';
import { resetPuzzleState } from './state/puzzles';
import { resetPuzzleMixState } from './state/puzzle-mix';
import { resetRatingState } from './state/rating';
import { resetReviewState } from './state/review';
import { resetSessionState } from './state/sessions';
import { resetTrackedThemeState } from './state/tracked-themes';


export function resetMockState(): void {
  resetAuthState();
  resetBillingState();
  resetChallengeState();
  resetCourseReviewState();
  resetDrillState();
  resetPlanState();
  resetProgressState();
  resetPuzzleState();
  resetPuzzleMixState();
  resetRatingState();
  resetReviewState();
  resetSessionState();
  resetTrackedThemeState();
}
