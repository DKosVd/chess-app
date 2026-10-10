import { http, HttpResponse } from 'msw';
import { getDailyPlan } from '@/mocks/state/plan';
import { getProgressSnapshot } from '@/mocks/state/progress';
import { learningQueueFor } from '@/mocks/state/review';
import { UNAUTHORIZED, jsonError } from './helpers';
import { userIdFromBearer } from './auth';
import { HTTP_STATUS } from '@/constants';
import type { FreeOnboardingInput } from '@/api/onboarding';



export const lightHandlers = [
  http.get('/api/v1/progress', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const snapshot = getProgressSnapshot(userId);
    
    
    
    return HttpResponse.json({ ...snapshot, learningQueue: learningQueueFor(userId) });
  }),

  http.get('/api/v1/plans/daily', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    return HttpResponse.json(getDailyPlan(userId));
  }),

  http.post('/api/v1/onboarding/free', async ({ request }) => {
    if (!userIdFromBearer(request)) return UNAUTHORIZED();
    const input = (await request.json().catch(() => ({}))) as Partial<FreeOnboardingInput>;
    if (!input.timeBudget || !input.mainGoal?.trim()) {
      return jsonError(HTTP_STATUS.BAD_REQUEST, 'timeBudget and mainGoal are required');
    }
    return new HttpResponse(null, { status: 204 });
  }),
];
