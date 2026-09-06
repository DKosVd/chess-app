import { http, HttpResponse } from 'msw';
import type { SessionAttempt } from '@/api/session';
import { ApiError } from '@/lib/api';
import {
  completeSession,
  demoPositionOr404,
  startDailyPlanSession,
  startTrainingRoomSession,
} from '@/mocks/state/sessions';
import { UNAUTHORIZED, jsonError } from './helpers';
import { userIdFromBearer } from './auth';


export const sessionHandlers = [
  http.post('/api/v1/training-room', async ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    
    return HttpResponse.json(startTrainingRoomSession(userId));
  }),

  http.post('/api/v1/plans/daily/start', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    return HttpResponse.json(startDailyPlanSession(userId));
  }),

  http.get('/api/v1/positions/:positionId', ({ request, params }) => {
    if (!userIdFromBearer(request)) return UNAUTHORIZED();
    try {
      return HttpResponse.json(demoPositionOr404(String(params.positionId)));
    } catch (err) {
      if (err instanceof ApiError) return jsonError(err.status, err.message);
      throw err;
    }
  }),

  http.post('/api/v1/sessions/:sessionId/complete', async ({ request, params }) => {
    if (!userIdFromBearer(request)) return UNAUTHORIZED();
    const body = (await request.json().catch(() => ({}))) as { attempts?: SessionAttempt[] };
    try {
      const session = completeSession(String(params.sessionId), body.attempts ?? []);
      return HttpResponse.json(session);
    } catch (err) {
      if (err instanceof ApiError) return jsonError(err.status, err.message);
      throw err;
    }
  }),
];
