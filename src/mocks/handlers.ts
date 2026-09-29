import type { HttpHandler } from 'msw';
import { authHandlers } from './handlers/auth';
import { lightHandlers } from './handlers/light';
import { sessionHandlers } from './handlers/session';
import { reviewHandlers } from './handlers/review';
import { challengeHandlers } from './handlers/challenge';
import { billingHandlers } from './handlers/billing';
import { boardPrefsHandlers } from './handlers/board-prefs';
import { catalogHandlers } from './handlers/catalog';
import { mediaHandlers } from './handlers/media';
import { drillHandlers } from './handlers/drills';
import { puzzleHandlers } from './handlers/puzzles';
import { ratingHandlers } from './handlers/rating';


export const handlers: HttpHandler[] = [
  ...authHandlers,
  ...lightHandlers,
  ...sessionHandlers,
  ...reviewHandlers,
  ...challengeHandlers,
  ...billingHandlers,
  ...boardPrefsHandlers,
  ...catalogHandlers,
  ...mediaHandlers,
  ...drillHandlers,
  ...puzzleHandlers,
  ...ratingHandlers,
];
