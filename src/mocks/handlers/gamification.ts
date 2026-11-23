import { HttpResponse, http } from 'msw';
import { HTTP_STATUS } from '@/constants';
import {
  getAchievements,
  getGamification,
  getShop,
  markResultSeen,
  MockGamificationError,
  purchase,
} from '@/mocks/state/gamification';
import { UNAUTHORIZED, jsonError } from './helpers';
import { userIdFromBearer } from './auth';

function mockError(error: unknown) {
  if (error instanceof MockGamificationError) {
    return jsonError(error.status, error.code, error.code);
  }
  throw error;
}


export const gamificationHandlers = [
  http.get('/api/v1/gamification', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    return HttpResponse.json(getGamification(userId));
  }),

  http.get('/api/v1/achievements', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    return HttpResponse.json(getAchievements(userId));
  }),

  http.get('/api/v1/shop/items', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    return HttpResponse.json(getShop(userId));
  }),

  http.post('/api/v1/shop/purchase', async ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    const body = (await request.json().catch(() => ({}))) as { sku?: unknown };
    if (typeof body.sku !== 'string' || body.sku.length === 0) {
      return jsonError(HTTP_STATUS.BAD_REQUEST, 'sku is required', 'BAD_REQUEST');
    }
    try {
      return HttpResponse.json(purchase(userId, body.sku));
    } catch (error) {
      return mockError(error);
    }
  }),

  http.post('/api/v1/gamification/result-seen', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    return HttpResponse.json(markResultSeen(userId));
  }),
];
