import { afterEach, describe, expect, it, vi } from 'vitest';
import { gamificationApi } from './gamification';



function stubJson(body: unknown) {
  const fetchMock = vi.fn((_input: string, _init?: RequestInit) =>
    Promise.resolve(Response.json(body)),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function callOf(fetchMock: ReturnType<typeof stubJson>, index = 0): [string, RequestInit] {
  return fetchMock.mock.calls[index] as [string, RequestInit];
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Геймификация: ответы контракта 16', () => {
  it('снимок читается с /me/gamification, nullable levelXpToNext не ломает профиль', async () => {
    const fetchMock = stubJson({
      day: {
        date: '2026-11-25',
        tier: 'LITE',
        setCode: 'PAID',
        threshold: 70,
        weightDone: 63,
        state: 'partial',
        resultSeen: true,
        items: [{ code: 'PLAN', weight: 25, done: 1, target: 1, href: '/', titleKey: 'plan' }],
      },
      profile: {
        xp: 1240,
        level: 10,
        levelXp: 101,
        pebbles: 120,
        streak: 3,
        streakBest: 6,
        trainingDays30: 14,
        tier: 'LITE',
      },
      trial: { active: false, daysUsed: 5, daysTotal: 5, finishedOn: null },
    });

    const snapshot = await gamificationApi.get();

    expect(callOf(fetchMock)[0]).toBe('/api/v1/me/gamification');
    expect(snapshot.profile.levelXpToNext).toBeNull();
    expect(snapshot.day.items[0]?.titleKey).toBe('plan');
  });

  it('достижения: progress и награды разложены, счётчики считаются из списка', async () => {
    const fetchMock = stubJson({
      items: [
        {
          code: 'TASKS_50',
          category: 'TASKS',
          target: 50,
          progress: 37,
          unlockedAt: null,
          xpReward: 60,
          pebbleReward: 25,
          titleKey: 'tasks-50',
        },
        {
          code: 'PLAN_FIRST',
          category: 'TASKS',
          target: 1,
          progress: 1,
          unlockedAt: '2026-11-20T10:00:00Z',
          xpReward: 10,
          pebbleReward: 5,
          titleKey: 'plan-first',
        },
      ],
    });

    const response = await gamificationApi.achievements();

    expect(callOf(fetchMock)[0]).toBe('/api/v1/me/gamification/achievements');
    expect(response.items[0]).toMatchObject({ code: 'TASKS_50', done: 37, xp: 60, pebbles: 25 });
    expect(response.items[0]?.unlocked).toBe(false);
    expect(response.items[1]?.unlocked).toBe(true);
    expect(response.unlockedCount).toBe(1);
    expect(response.totalCount).toBe(2);
  });

  it('товары: titleKey и asset читаются, владение приходит с сервера', async () => {
    const fetchMock = stubJson({
      pebbles: 120,
      items: [
        {
          sku: 'piece-amber',
          category: 'pieces',
          price: 80,
          owned: false,
          asset: '/demo/shop/piece-amber.png',
          titleKey: 'piece-amber',
          sort: 1,
        },
      ],
    });

    const shop = await gamificationApi.shop();

    expect(callOf(fetchMock)[0]).toBe('/api/v1/shop/items');
    expect(shop.items[0]).toMatchObject({
      sku: 'piece-amber',
      owned: false,
      asset: '/demo/shop/piece-amber.png',
      titleKey: 'piece-amber',
    });
  });

  it('покупка шлёт sku и обязательный Idempotency-Key, ответ без снимка', async () => {
    const fetchMock = stubJson({
      purchaseId: '11111111-1111-4111-8111-111111111111',
      pebbles: 40,
      item: { sku: 'piece-amber', owned: true },
      events: [{ type: 'PURCHASE', sku: 'piece-amber', price: 80 }],
      purchasedAt: '2026-11-25T09:00:00Z',
    });

    const result = await gamificationApi.purchase('piece-amber');
    const [url, init] = callOf(fetchMock);
    const key = (init.headers as Record<string, string>)['Idempotency-Key'] ?? '';

    expect(url).toBe('/api/v1/shop/purchase');
    expect(init.method).toBe('POST');
    expect(JSON.parse(String(init.body))).toEqual({ sku: 'piece-amber' });
    expect(key.length).toBeGreaterThanOrEqual(8);
    expect(key.length).toBeLessThanOrEqual(64);
    expect(result).toMatchObject({ pebbles: 40, item: { sku: 'piece-amber', owned: true } });
    expect(result.events).toHaveLength(1);
    expect(result.gamification).toBeNull();
  });

  it('итог дня закрывается на /me/gamification/day/result-seen', async () => {
    const fetchMock = stubJson({
      day: {
        date: '2026-11-25',
        tier: 'LITE',
        setCode: 'PAID',
        threshold: 70,
        weightDone: 100,
        state: 'full',
        resultSeen: true,
        items: [],
      },
      profile: {
        xp: 1240,
        level: 10,
        levelXp: 101,
        levelXpToNext: 166,
        pebbles: 120,
        streak: 3,
        streakBest: 6,
        trainingDays30: 14,
        tier: 'LITE',
      },
      trial: { active: false, daysUsed: 5, daysTotal: 5, finishedOn: null },
    });

    const snapshot = await gamificationApi.markResultSeen();
    const [url, init] = callOf(fetchMock);

    expect(url).toBe('/api/v1/me/gamification/day/result-seen');
    expect(init.method).toBe('POST');
    expect(snapshot.day.resultSeen).toBe(true);
    expect(snapshot.profile.levelXpToNext).toBe(166);
  });
});
