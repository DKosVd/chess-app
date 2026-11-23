import { resetAuthState } from './handlers/auth';
import { resetAnalysisGamesState } from './state/analysis-games';
import { resetBillingState } from './state/billing';
import { resetChallengeState } from './state/challenge';
import { resetCourseReviewState } from './state/course-review';
import { resetDrillState } from './state/drills';
import { resetEventsState } from './state/events';
import { resetGamificationState } from './state/gamification';
import { resetPlanState } from './state/plan';
import { resetProgressState } from './state/progress';
import { resetPuzzleState } from './state/puzzles';
import { resetPuzzleMixState } from './state/puzzle-mix';
import { resetRatingState } from './state/rating';
import { resetReviewState } from './state/review';
import { resetSessionState } from './state/sessions';
import { resetStudiesState } from './state/studies';
import { resetTrackedThemeState } from './state/tracked-themes';
import { resetReferralState } from './handlers/referrals';
import { resetPromoState } from './handlers/promo';


export function resetMockState(): void {
  resetAuthState();
  resetAnalysisGamesState();
  resetBillingState();
  resetChallengeState();
  resetCourseReviewState();
  resetDrillState();
  resetEventsState();
  resetGamificationState();
  resetPlanState();
  resetProgressState();
  resetPuzzleState();
  resetPuzzleMixState();
  resetRatingState();
  resetReviewState();
  resetSessionState();
  resetStudiesState();
  resetTrackedThemeState();
  resetReferralState();
  resetPromoState();
}
