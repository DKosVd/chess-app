import type { HttpHandler } from 'msw';
import { authHandlers } from './handlers/auth';
import { lightHandlers } from './handlers/light';
import { sessionHandlers } from './handlers/session';
import { reviewHandlers } from './handlers/review';
import { challengeHandlers } from './handlers/challenge';
import { billingHandlers } from './handlers/billing';
import { botsHandlers } from './handlers/bots';
import { catalogHandlers } from './handlers/catalog';
import { mediaHandlers } from './handlers/media';
import { drillHandlers } from './handlers/drills';
import { openingsHandlers } from './handlers/openings';
import { puzzleHandlers } from './handlers/puzzles';
import { ratingHandlers } from './handlers/rating';
import { analysisGamesHandlers } from './handlers/analysis-games';
import { eventHandlers } from './handlers/events';
import { studiesHandlers } from './handlers/studies';
import { feedbackHandlers } from './handlers/feedback';
import { referralsHandlers } from './handlers/referrals';
import { promoHandlers } from './handlers/promo';
import { gamificationHandlers } from './handlers/gamification';


export const handlers: HttpHandler[] = [
  ...authHandlers,
  ...lightHandlers,
  ...sessionHandlers,
  ...reviewHandlers,
  ...challengeHandlers,
  ...billingHandlers,
  ...botsHandlers,
  ...catalogHandlers,
  ...mediaHandlers,
  ...drillHandlers,
  ...openingsHandlers,
  ...puzzleHandlers,
  ...ratingHandlers,
  ...analysisGamesHandlers,
  ...eventHandlers,
  ...studiesHandlers,
  ...feedbackHandlers,
  ...referralsHandlers,
  ...promoHandlers,
  ...gamificationHandlers,
];
