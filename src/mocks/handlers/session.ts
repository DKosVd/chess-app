import { http, HttpResponse } from 'msw';
import type { SessionAttempt } from '@/api/session';
import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import { DEMO_POSITIONS } from '@/mocks/data/positions';
import {
  completeSession,
  createSession,
  demoPositionOr404,
  findSession,
} from '@/mocks/state/sessions';
import { UNAUTHORIZED, jsonError } from './helpers';
import { userIdFromBearer } from './auth';


export const sessionHandlers = [
  http.post('/api/v1/sessions', async ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const body = (await request.json().catch(() => ({}))) as {
      type?: string;
      positionIds?: string[];
    };
    if (body.type === 'DAILY_PLAN') {
      
      return HttpResponse.json(createSession(userId, 'DAILY_PLAN', []));
    }
    
    
    if (body.type === 'REVIEW' && body.positionIds?.length) {
      return HttpResponse.json(createSession(userId, 'REVIEW', body.positionIds));
    }
    return jsonError(HTTP_STATUS.BAD_REQUEST, 'Unsupported session type');
  }),

  http.get('/api/v1/sessions/:sessionId', ({ request, params }) => {
    if (!userIdFromBearer(request)) return UNAUTHORIZED();
    try {
      return HttpResponse.json(findSession(String(params.sessionId)));
    } catch (err) {
      if (err instanceof ApiError) return jsonError(err.status, err.message);
      throw err;
    }
  }),

  http.get('/api/v1/tasks/next', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const url = new URL(request.url);
    const themeId = url.searchParams.get('themeId') ?? '';
    const position = DEMO_POSITIONS[0];
    return HttpResponse.json({
      themeId,
      themeCode: 'tactics',
      themeName: 'Тактика',
      position,
    });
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
