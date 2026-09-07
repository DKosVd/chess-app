import type { HttpHandler } from 'msw';
import { authHandlers } from './handlers/auth';
import { lightHandlers } from './handlers/light';
import { sessionHandlers } from './handlers/session';
import { reviewHandlers } from './handlers/review';
import { challengeHandlers } from './handlers/challenge';
import { billingHandlers } from './handlers/billing';
import { profileHandlers } from './handlers/profile';
import { catalogHandlers } from './handlers/catalog';
import { diagnosticHandlers } from './handlers/diagnostic';


export const handlers: HttpHandler[] = [
  ...authHandlers,
  ...lightHandlers,
  ...sessionHandlers,
  ...reviewHandlers,
  ...challengeHandlers,
  ...billingHandlers,
  ...profileHandlers,
  ...catalogHandlers,
  ...diagnosticHandlers,
];
