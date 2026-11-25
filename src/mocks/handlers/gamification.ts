import { HttpResponse, http } from 'msw';
import { HTTP_STATUS } from '@/constants';
import type { AchievementsResponse, ShopResponse } from '@/api/gamification';
import {
  getAchievements,
  getGamification,
  getShop,
  markResultSeen,
  MockGamificationError,
  purchase,
} from '@/mocks/state/gamification';
import { uuid } from '@/mocks/uuid';
import { UNAUTHORIZED, jsonError } from './helpers';
import { userIdFromBearer } from './auth';

function mockError(error: unknown) {
  if (error instanceof MockGamificationError) {
    return jsonError(error.status, error.code, error.code);
  }
  throw error;
}


function achievementsBody(response: AchievementsResponse) {
  return {
    items: response.items.map((item) => ({
      code: item.code,
      category: item.category ?? undefined,
      target: item.target,
      progress: item.done,
      unlockedAt: item.unlockedAt,
      xpReward: item.xp,
      pebbleReward: item.pebbles,
      titleKey: item.titleKey ?? undefined,
      title: item.title ?? undefined,
      description: item.description ?? undefined,
      color: item.color ?? undefined,
    })),
  };
}

function shopBody(response: ShopResponse) {
  return {
    pebbles: response.pebbles,
    items: response.items.map((item) => ({
      sku: item.sku,
      category: item.category,
      price: item.price,
      owned: item.owned,
      asset: item.asset,
      titleKey: item.titleKey ?? undefined,
      sort: item.sort,
      title: item.title ?? undefined,
      description: item.description ?? undefined,
      color: item.color ?? undefined,
    })),
  };
}


export const gamificationHandlers = [
  http.get('/api/v1/me/gamification', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    return HttpResponse.json(getGamification(userId));
  }),

  http.get('/api/v1/me/gamification/achievements', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    return HttpResponse.json(achievementsBody(getAchievements(userId)));
  }),

  http.get('/api/v1/shop/items', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    return HttpResponse.json(shopBody(getShop(userId)));
  }),

  http.post('/api/v1/shop/purchase', async ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    
    const key = request.headers.get('Idempotency-Key') ?? '';
    if (key.length < 8 || key.length > 64) {
      return jsonError(HTTP_STATUS.BAD_REQUEST, 'Idempotency-Key is required', 'BAD_REQUEST');
    }
    const body = (await request.json().catch(() => ({}))) as { sku?: unknown };
    if (typeof body.sku !== 'string' || body.sku.length === 0) {
      return jsonError(HTTP_STATUS.BAD_REQUEST, 'sku is required', 'BAD_REQUEST');
    }
    try {
      const result = purchase(userId, body.sku);
      return HttpResponse.json({
        purchaseId: uuid(),
        pebbles: result.pebbles,
        item: { sku: result.item.sku, owned: result.item.owned },
        events: [{ type: 'PURCHASE', sku: result.item.sku, price: result.item.price }],
        purchasedAt: new Date().toISOString(),
      });
    } catch (error) {
      return mockError(error);
    }
  }),

  http.post('/api/v1/me/gamification/day/result-seen', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    return HttpResponse.json(markResultSeen(userId));
  }),
];
